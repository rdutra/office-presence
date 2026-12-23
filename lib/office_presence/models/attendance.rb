# frozen_string_literal: true

require "time"
require "date"
require_relative "person"

module OfficePresence
  module Models
    class Attendance
      attr_reader :db

      def initialize(db)
        @db = db
      end

      def all
        db[:attendance].all
      end

      def find_by_mac_and_date(mac:, date:)
        db[:attendance].where(mac: mac, date: date).first
      end

      def record(mac:, timestamp: nil, date: nil)
        timestamp ||= Time.now.utc.iso8601.gsub(/\+00:00\z/, "Z")
        date ||= Time.now.utc.strftime("%Y-%m-%d")
        user_id = db[:people].where(mac: mac).get(:user_id) if db[:people].columns.include?(:user_id)
        
        conflict_update = { last_seen_utc: timestamp }
        conflict_update[:user_id] = user_id if user_id
        db[:attendance].insert_conflict(
          target: [:mac, :date],
          update: conflict_update
        ).insert(
          mac: mac,
          date: date,
          user_id: user_id,
          first_seen_utc: timestamp,
          last_seen_utc: timestamp
        )
      end

      def top_attendees(limit: 10)
        top_attendees_in_range(limit: limit)
      end

      def days_for_mac(mac)
        db[:attendance]
          .where(mac: mac)
          .select { count(distinct(:date)).as(:days) }
          .first[:days]
      end

      def week_bounds(reference_date = Date.today)
        date = to_date(reference_date)
        start_of_week = date - (date.cwday - 1)
        [start_of_week, start_of_week + 6]
      end

      def top_attendees_in_range(start_date: nil, end_date: nil, limit: 10)
        devices_for_attendance = db[:devices].select(:mac, :device_id).as(:devices_for_attendance)
        people_by_device = db[:people].as(:people_by_device)
        person_expr = Sequel.function(:coalesce, Sequel[:people][:person], Sequel[:people_by_device][:person])
        user_id_expr = Sequel.function(:coalesce, Sequel[:attendance][:user_id], Sequel[:people][:user_id], Sequel[:people_by_device][:user_id])
        identity_expr = user_id_expr
        person_key_expr = Sequel.function(:coalesce, Sequel[:people][:mac], Sequel[:people_by_device][:mac], Sequel[:attendance][:mac])
        identity_expr = Sequel.function(:coalesce, identity_expr, person_key_expr)
        visible_expr = Sequel.function(:coalesce, Sequel[:people][:visible], Sequel[:people_by_device][:visible], true)

        dataset = db[:attendance]
          .left_join(:people, mac: :mac)
          .left_join(devices_for_attendance, Sequel[:attendance][:mac] => Sequel[:devices_for_attendance][:mac])
          .left_join(people_by_device, Sequel[:people_by_device][:device_id] => Sequel[:devices_for_attendance][:device_id])
          .where(
            Sequel.|(
              Sequel.~(Sequel[:people][:person] => nil),
              Sequel.~(Sequel[:people_by_device][:person] => nil)
            )
          )
          .where(visible_expr => true)
          .exclude(Person.anonymous_name_condition(person_expr))

        if start_date
          dataset = dataset.where { Sequel[:attendance][:date] >= start_date.to_s }
        end
        if end_date
          dataset = dataset.where { Sequel[:attendance][:date] <= end_date.to_s }
        end

        image_url_expr = Sequel.function(:coalesce, Sequel[:people][:image_url], Sequel[:people_by_device][:image_url])

        dataset
          .select(
            Sequel.function(:min, person_key_expr).as(:person_key),
            person_expr.as(:person),
            user_id_expr.as(:user_id),
            Sequel.function(:max, image_url_expr).as(:image_url),
            Sequel.function(:count, Sequel.function(:distinct, Sequel[:attendance][:date])).as(:days)
          )
          .group(identity_expr, person_expr, user_id_expr)
          .order(Sequel.desc(:days), person_expr)
          .limit(limit)
          .all
          .map { |row| { person_key: row[:person_key], person: row[:person], user_id: row[:user_id], days: row[:days], image_url: row[:image_url] } }
      end

      def top_attendees_for_week(reference_time: Time.now, limit: 10)
        start_date, end_date = week_bounds(to_date(reference_time))
        top_attendees_in_range(start_date: start_date, end_date: end_date, limit: limit)
      end

      def winner_for_week(reference_time: Time.now)
        top_attendees_for_week(reference_time: reference_time, limit: 1).first
      end

      def top_attendees_with_max_days(start_date: nil, end_date: nil)
        all_attendees = top_attendees_in_range(start_date: start_date, end_date: end_date, limit: 1000)
        return [] if all_attendees.empty?
        
        max_days = all_attendees.first[:days]
        all_attendees.select { |attendee| attendee[:days] == max_days }
      end

      def stats_summary(start_date: nil, end_date: nil)
        devices_for_attendance = db[:devices].select(:mac, :device_id).as(:devices_for_attendance)
        people_by_device = db[:people].as(:people_by_device)
        person_expr = Sequel.function(:coalesce, Sequel[:people][:person], Sequel[:people_by_device][:person])
        user_id_expr = Sequel.function(:coalesce, Sequel[:attendance][:user_id], Sequel[:people][:user_id], Sequel[:people_by_device][:user_id])
        identity_expr = Sequel.function(:coalesce, user_id_expr, Sequel[:people][:mac], Sequel[:people_by_device][:mac], Sequel[:attendance][:mac])
        person_key_expr = Sequel.function(:coalesce, Sequel[:people][:mac], Sequel[:people_by_device][:mac], Sequel[:attendance][:mac])
        visible_expr = Sequel.function(:coalesce, Sequel[:people][:visible], Sequel[:people_by_device][:visible], true)

        dataset = db[:attendance]
          .left_join(:people, mac: :mac)
          .left_join(devices_for_attendance, Sequel[:attendance][:mac] => Sequel[:devices_for_attendance][:mac])
          .left_join(people_by_device, Sequel[:people_by_device][:device_id] => Sequel[:devices_for_attendance][:device_id])
          .where(
            Sequel.|(
              Sequel.~(Sequel[:people][:person] => nil),
              Sequel.~(Sequel[:people_by_device][:person] => nil)
            )
          )
          .where(visible_expr => true)
          .exclude(Person.anonymous_name_condition(person_expr))

        if start_date
          dataset = dataset.where { Sequel[:attendance][:date] >= start_date.to_s }
        end
        if end_date
          dataset = dataset.where { Sequel[:attendance][:date] <= end_date.to_s }
        end

        hours_expr = Sequel.lit("SUM(strftime('%s', attendance.last_seen_utc) - strftime('%s', attendance.first_seen_utc)) / 3600.0")

        dataset
          .select(
            Sequel.function(:min, person_key_expr).as(:person_key),
            person_expr.as(:person),
            user_id_expr.as(:user_id),
            Sequel.function(:count, Sequel.function(:distinct, Sequel[:attendance][:date])).as(:days_attended),
            hours_expr.as(:total_hours)
          )
          .group(identity_expr, person_expr, user_id_expr)
          .order(Sequel.desc(:total_hours), person_expr)
          .all
          .map do |row|
            {
              person_key: row[:person_key],
              person: row[:person],
              user_id: row[:user_id],
              days_attended: row[:days_attended],
              total_hours: row[:total_hours] ? row[:total_hours].round(2) : 0.0
            }
          end
      end

      def daily_attendance_timeline(limit: 30, offset: 0)
        end_date = Date.today - offset
        start_date = end_date - limit + 1

        devices_for_attendance = db[:devices].select(:mac, :device_id).as(:devices_for_attendance)
        people_by_device = db[:people].as(:people_by_device)
        person_expr = Sequel.function(:coalesce, Sequel[:people][:person], Sequel[:people_by_device][:person])
        user_id_expr = Sequel.function(:coalesce, Sequel[:attendance][:user_id], Sequel[:people][:user_id], Sequel[:people_by_device][:user_id])
        person_key_expr = Sequel.function(:coalesce, user_id_expr, Sequel[:people][:mac], Sequel[:people_by_device][:mac], Sequel[:attendance][:mac])
        visible_expr = Sequel.function(:coalesce, Sequel[:people][:visible], Sequel[:people_by_device][:visible], true)

        dataset = db[:attendance]
          .left_join(:people, mac: :mac)
          .left_join(devices_for_attendance, Sequel[:attendance][:mac] => Sequel[:devices_for_attendance][:mac])
          .left_join(people_by_device, Sequel[:people_by_device][:device_id] => Sequel[:devices_for_attendance][:device_id])
          .where(
            Sequel.|(
              Sequel.~(Sequel[:people][:person] => nil),
              Sequel.~(Sequel[:people_by_device][:person] => nil)
            )
          )
          .where(visible_expr => true)
          .exclude(Person.anonymous_name_condition(person_expr))
          .where { Sequel[:attendance][:date] >= start_date.to_s }
          .where { Sequel[:attendance][:date] <= end_date.to_s }

        hours_expr = Sequel.lit("SUM(strftime('%s', attendance.last_seen_utc) - strftime('%s', attendance.first_seen_utc)) / 3600.0")

        db_results = dataset
          .select(
            Sequel[:attendance][:date],
            Sequel.function(:count, Sequel.function(:distinct, person_key_expr)).as(:unique_people),
            hours_expr.as(:total_hours)
          )
          .group(Sequel[:attendance][:date])
          .all

        results_by_date = db_results.map do |row|
          [row[:date], {
            unique_people: row[:unique_people],
            total_hours: row[:total_hours] ? row[:total_hours].round(2) : 0.0
          }]
        end.to_h

        (0...limit).map do |i|
          date_str = (end_date - i).to_s
          {
            date: date_str,
            unique_people: results_by_date[date_str] ? results_by_date[date_str][:unique_people] : 0,
            total_hours: results_by_date[date_str] ? results_by_date[date_str][:total_hours] : 0.0
          }
        end
      end

      def person_daily_timeline_by_user_id(user_id:)
        dataset = db[:attendance].where(user_id: user_id)
        hours_expr = Sequel.lit("SUM(strftime('%s', attendance.last_seen_utc) - strftime('%s', attendance.first_seen_utc)) / 3600.0")

        dataset
          .select(
            Sequel[:attendance][:date],
            Sequel.function(:min, Sequel[:attendance][:first_seen_utc]).as(:first_seen_utc),
            Sequel.function(:max, Sequel[:attendance][:last_seen_utc]).as(:last_seen_utc),
            hours_expr.as(:total_hours)
          )
          .group(Sequel[:attendance][:date])
          .order(Sequel.desc(Sequel[:attendance][:date]))
          .all
          .map do |row|
            {
              date: row[:date],
              first_seen_utc: row[:first_seen_utc],
              last_seen_utc: row[:last_seen_utc],
              total_hours: row[:total_hours] ? row[:total_hours].round(2) : 0.0
            }
          end
      end

      def person_stats_summary_by_user_id(user_id:)
        dataset = db[:attendance].where(user_id: user_id)
        hours_expr = Sequel.lit("SUM(strftime('%s', attendance.last_seen_utc) - strftime('%s', attendance.first_seen_utc)) / 3600.0")

        row = dataset
          .select(
            Sequel.function(:count, Sequel.function(:distinct, Sequel[:attendance][:date])).as(:days_attended),
            hours_expr.as(:total_hours)
          )
          .first

        {
          user_id: user_id,
          days_attended: row[:days_attended] || 0,
          total_hours: row[:total_hours] ? row[:total_hours].round(2) : 0.0
        }
      end

      def yearly_recap_by_user_id(user_id:, year:)
        start_date = Date.new(Integer(year), 1, 1)
        end_date = Date.new(Integer(year), 12, 31)
        rows = db[:attendance]
          .where(user_id: user_id)
          .where { Sequel[:date] >= start_date.to_s }
          .where { Sequel[:date] <= end_date.to_s }
          .select(
            :date,
            Sequel.function(:min, :first_seen_utc).as(:first_seen_utc),
            Sequel.function(:max, :last_seen_utc).as(:last_seen_utc)
          )
          .group(:date)
          .order(:date)
          .all

        day_hours = rows.map do |row|
          first_seen = Time.parse(row[:first_seen_utc]).getlocal
          last_seen = Time.parse(row[:last_seen_utc])
          { date: Date.parse(row[:date]), first_seen: first_seen, hours: [(last_seen - first_seen) / 3600.0, 0].max }
        end
        dates = day_hours.map { |day| day[:date] }
        streak = longest_streak(dates)
        weekday_counts = dates.group_by { |date| date.strftime("%A") }.transform_values(&:length)
        month_counts = dates.group_by { |date| date.strftime("%B") }.transform_values(&:length)
        yearly_stats = stats_summary(start_date: start_date, end_date: end_date).sort_by { |stat| [-stat[:days_attended], stat[:person].to_s] }
        rank = yearly_stats.index { |stat| stat[:user_id] == user_id }

        {
          year: Integer(year),
          days_attended: day_hours.length,
          total_hours: day_hours.sum { |day| day[:hours] }.round(1),
          earliest_arrival: day_hours.map { |day| day[:first_seen].strftime("%H:%M") }.min,
          favorite_weekday: weekday_counts.max_by { |weekday, count| [count, weekday] }&.first,
          busiest_month: month_counts.max_by { |month, count| [count, month] }&.first,
          longest_streak: streak,
          first_office_day: dates.first&.to_s,
          last_office_day: dates.last&.to_s,
          rank: rank ? rank + 1 : nil,
          total_ranked_people: yearly_stats.length
        }
      end

      private

      def longest_streak(dates)
        best = current = 0
        previous = nil
        dates.each do |date|
          current = previous && date == previous + 1 ? current + 1 : 1
          best = [best, current].max
          previous = date
        end
        best
      end

      def to_date(value)
        return value if value.is_a?(Date)
        return value.to_date if value.respond_to?(:to_date)
        Date.parse(value.to_s)
      end
    end
  end
end
