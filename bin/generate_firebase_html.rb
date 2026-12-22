#!/usr/bin/env ruby
# frozen_string_literal: true

# Firebase HTML Generator
# This script renders the dashboard_modern.erb template as static HTML for Firebase deployment
# It includes Firebase-specific JavaScript and CSS overrides for mobile scrolling

require "bundler/setup"
require "sinatra/base"
require "erb"
require "stringio"

# Get template parameter (defaults to "modern")
TEMPLATE_NAME = ARGV[0] || "modern"

# Validate template name
valid_templates = %w[modern geocities christmas summer easter autumn spring worldcup stickers nostalgia enterprise halloween arbolito]
unless valid_templates.include?(TEMPLATE_NAME)
  puts "❌ Error: Invalid template '#{TEMPLATE_NAME}'"
  puts "Valid templates: #{valid_templates.join(', ')}"
  exit 1
end

# Define paths
SCRIPT_DIR = File.expand_path(__dir__)
PROJECT_DIR = File.expand_path("..", SCRIPT_DIR)
TEMPLATE_PATH = File.join(PROJECT_DIR, "views", "dashboard_#{TEMPLATE_NAME}.erb")
OUTPUT_PATH = File.join(PROJECT_DIR, "firebase_public", "index.html")

# Check if template exists
unless File.exist?(TEMPLATE_PATH)
  puts "❌ Error: Template not found at #{TEMPLATE_PATH}"
  exit 1
end

puts "=" * 60
puts "Generating Firebase HTML from ERB template"
puts "=" * 60
puts "Template: dashboard_#{TEMPLATE_NAME}.erb"
puts ""

# Create a minimal Sinatra app just for rendering
class TemplateRenderer < Sinatra::Base
  set :root, PROJECT_DIR
  set :views, File.join(PROJECT_DIR, "views")

  # Override erb helper to prevent it from trying to render partials
  def erb(template_name, options = {})
    # If it's the _registration partial, return empty string for Firebase mode
    return "" if template_name == :_registration

    # Otherwise use the default Sinatra erb rendering
    super
  end
end

# Render the ERB template using Sinatra's rendering engine
def render_template
  app = TemplateRenderer.new

  # Create a mock request for Sinatra
  env = {
    'REQUEST_METHOD' => 'GET',
    'PATH_INFO' => '/',
    'SCRIPT_NAME' => '',
    'rack.url_scheme' => 'http',
    'SERVER_NAME' => 'localhost',
    'SERVER_PORT' => '4567',
    'rack.input' => StringIO.new,
    'rack.errors' => $stderr
  }

  # Use Sinatra's template rendering directly
  app.settings.set :views, File.join(PROJECT_DIR, "views")

  # Render using ERB directly with the template
  template_content = File.read(TEMPLATE_PATH, encoding: 'UTF-8')

  # Create a context with the data the template expects
  context = Object.new
  context.define_singleton_method(:now) { Time.now }
  context.define_singleton_method(:mapped_present) { [] }
  context.define_singleton_method(:mapped_absent) { [] }
  context.define_singleton_method(:present_count) { 0 }
  context.define_singleton_method(:total_people) { 0 }
  context.define_singleton_method(:top_attendees) { [] }
  context.define_singleton_method(:daily_record) { 0 }
  context.define_singleton_method(:all_time_record) { 0 }
  context.define_singleton_method(:current_week_start) { "" }
  context.define_singleton_method(:current_week_end) { "" }
  context.define_singleton_method(:last_week_winner) { nil }
  context.define_singleton_method(:aggregated_winners) { [] }
  context.define_singleton_method(:attendance_trend) { [] }
  context.define_singleton_method(:show_in_office_tile) { true }
  context.define_singleton_method(:show_registered_users_tile) { true }
  context.define_singleton_method(:show_today_record_tile) { true }
  context.define_singleton_method(:show_all_time_record_tile) { true }
  context.define_singleton_method(:template_key) { :modern }
  context.define_singleton_method(:firebase_mode) { true }

  # Define the erb helper method for the context
  context.define_singleton_method(:erb) do |partial_name|
    if TEMPLATE_NAME == "spring" && partial_name == :_registration
      partial_path = File.join(PROJECT_DIR, "views", "_registration.erb")
      ERB.new(File.read(partial_path, encoding: "UTF-8"), trim_mode: "-").result(context.instance_eval { binding })
    else
      ""
    end
  end

  # Render the template with UTF-8 encoding
  erb_template = ERB.new(template_content, trim_mode: '-')
  erb_template.result(context.instance_eval { binding }).force_encoding('UTF-8')
end

# Render the ERB template
rendered_html = render_template

# Post-process the HTML to add Firebase-specific code
# 1. Remove the registration modal (not needed in Firebase mode)
# 2. Remove registration-related scripts
# 3. Add Firebase JavaScript and CSS overrides

# Remove registration modal from read-only Firebase templates. Spring keeps it
# because Clippy is its registration entry point.
unless TEMPLATE_NAME == "spring"
  rendered_html = rendered_html.gsub(/<!-- Registration Dialog Box -->\s*<div id="registrationModal".*?<\/div>\s*<!--/m, '<!--')
  rendered_html = rendered_html.gsub(/<div id="registrationModal"[^>]*>.*?<\/div>\s*(?=<script)/m, '') if rendered_html.include?('registrationModal')
end

# Remove registration scripts
rendered_html = rendered_html.gsub(%r{<script src="/js/registration\.js"></script>\s*}, '') unless TEMPLATE_NAME == "spring"
rendered_html = rendered_html.gsub(%r{<script src="/js/stickers-dashboard\.js"></script>\s*}, '') if TEMPLATE_NAME == "stickers"

# Add Firebase-specific styles before </head>
# Add Firebase-specific styles before </head>
firebase_styles = <<~FIREBASE_CSS
  <style>
    .loading {
      text-align: center;
      padding: 2rem 1rem;
      font-size: 1.2rem;
      opacity: 0.85;
    }

    body.nostalgia-theme {
      overflow: hidden;
    }

    body.nostalgia-theme .loading,
    body.nostalgia-theme .error {
      position: fixed;
      z-index: 1200;
      top: 0;
      left: 0;
      right: 0;
      margin: 0;
      border-radius: 0;
      backdrop-filter: blur(6px);
    }

    @media (max-width: 760px) {
      body.nostalgia-theme {
        height: auto;
        overflow-x: hidden;
        overflow-y: auto;
      }

      body.nostalgia-theme .loading {
        top: auto;
        bottom: 8px;
        left: auto;
        right: 8px;
        width: auto;
        max-width: calc(100vw - 24px);
        padding: 0.45rem 0.6rem;
        font-size: 0.78rem;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(7, 4, 10, 0.68);
      }

      body.nostalgia-theme .error {
        font-size: 0.78rem;
        padding: 0.6rem;
      }
    }

    .error {
      display: none;
      background: rgba(239, 68, 68, 0.2);
      border: 2px solid rgba(239, 68, 68, 0.5);
      border-radius: 0.5rem;
      padding: 1rem;
      margin: 0 0 1rem 0;
      text-align: center;
    }

    /* Firebase embed overrides - enable scrolling on mobile */
    body {
      overflow-y: auto;
    }

    .container {
      height: auto;
      min-height: calc(100vh - 2rem);
    }

    @media (max-width: 768px) {
      .container {
        min-height: auto;
        padding-bottom: 2rem;
      }
    }

    /* Hide register button in Firebase mode */
    .register-button, .register-button-wc, .packet-button, .register-button-ns, .register-btn {
      display: none !important;
    }

    /* Stickers theme specific fix for firebase embed */
    body.stickers-theme {
      overflow: auto;
    }
    
    body.stickers-theme .album-container {
      height: 95vh;
    }
    
    @media (max-width: 850px) {
      body.stickers-theme .album-container {
        height: auto;
      }
    }
  </style>
FIREBASE_CSS

# Add foil/shine CSS only for compatible templates
if ["modern", "stickers", "autumn", "summer", "easter", "christmas"].include?(TEMPLATE_NAME)
  foil_styles = <<~FOIL_CSS
    <style>
      /* Foil/Shine effect for present individuals */
      .person-card.status-active, .sticker.present {
        background: linear-gradient(135deg, 
          var(--foil-color, white) 0%, 
          var(--foil-color-bright, white) 50%, 
          var(--foil-color, white) 100%
        ) !important;
        overflow: hidden;
      }

      .person-card.status-active {
        border: 2px solid var(--foil-color-dark, #fff) !important;
        border-left-width: 6px !important;
        position: relative;
      }

      .sticker.present {
        /* Keep absolute positioning and 1px border from stickers.css */
        position: absolute;
        border: 1px solid var(--foil-color-dark, #fff) !important;
      }

      .person-card.status-active .person-name, 
      .person-card.status-active .person-device,
      .sticker.present .sticker-name {
        color: var(--foil-color-dark, #000) !important;
      }

      .person-card.status-active::before, .sticker.present::before {
        content: '';
        position: absolute;
        top: 0;
        left: -150%;
        width: 50%;
        height: 100%;
        background: linear-gradient(
          to right,
          rgba(255, 255, 255, 0) 0%,
          rgba(255, 255, 255, 0.6) 50%,
          rgba(255, 255, 255, 0) 100%
        );
        transform: skewX(-30deg);
        z-index: 4;
        pointer-events: none;
        animation: sticker-shine 4s infinite;
        animation-delay: var(--shine-delay, 0s);
      }

      @keyframes sticker-shine {
        0% { left: -150%; }
        15% { left: 150%; }
        100% { left: 150%; }
      }
    </style>
  FOIL_CSS
  firebase_styles += foil_styles
end

rendered_html = rendered_html.sub("</head>", "#{firebase_styles}\n</head>")

# Add loading and error states at the beginning of body
loading_text = TEMPLATE_NAME == "nostalgia" ? "Cargando datos de la pista..." : "Loading dashboard data..."
loading_divs = <<~LOADING_HTML
  <div id="loading" class="loading">#{loading_text}</div>
  <div id="error" class="error"></div>

LOADING_HTML

rendered_html = rendered_html.sub(/(<body[^>]*>)/, "\\1\n#{loading_divs}")

# Keep the server-rendered template visible while Firebase connects. This is
# important for public embeds: a transient database/configuration failure
# should never turn the whole page into a blank screen.
if TEMPLATE_NAME == "stickers"
  rendered_html = rendered_html.sub(/<div class="([^"]*\balbum-container\b[^"]*)">/, '<div class="\1" id="album-container">')
elsif TEMPLATE_NAME == "nostalgia"
  rendered_html = rendered_html.sub(/<main class="nostalgia-stage">/, '<main class="nostalgia-stage" id="dashboard">')
elsif TEMPLATE_NAME == "halloween"
  rendered_html = rendered_html.sub(/<main class="house-experience"/, '<main class="house-experience" id="dashboard"')
elsif TEMPLATE_NAME == "arbolito"
  rendered_html = rendered_html.sub('<main class="arbolito-room">', '<main class="arbolito-room" id="dashboard">')
else
  rendered_html = rendered_html.sub(/<div class="([^"]*\bcontainer\b[^"]*)">/, '<div class="\1" id="dashboard">')
end


# Remove timezone.js and dashboard.js, replace with Firebase script
rendered_html = rendered_html.gsub(%r{<script src="/js/timezone\.js"></script>\s*}, '')
rendered_html = rendered_html.gsub(%r{<script src="/js/dashboard\.js"></script>\s*}, '')
rendered_html = rendered_html.gsub(%r{<script src="/js/nostalgia-dashboard\.js"></script>\s*}, '') if TEMPLATE_NAME == "nostalgia"
# ONLY remove worldcup-dashboard.js if it's NOT the worldcup template
# Actually, for consistency with the user's request, we keep it for worldcup
rendered_html = rendered_html.gsub(%r{<script src="/js/worldcup-dashboard\.js"></script>\s*}, '') if TEMPLATE_NAME != "worldcup"

if TEMPLATE_NAME == "spring"
  rendered_html = rendered_html.sub('<script src="/js/spring.js"></script>', "<script>window.firebaseMode = true;</script>\n    <script src=\"/js/spring.js\"></script>")
elsif TEMPLATE_NAME == "halloween"
  rendered_html = rendered_html.sub('<script src="/js/halloween.js"></script>', "<script>window.FIREBASE_MODE = true;</script>\n    <script src=\"/js/halloween.js\"></script>")
elsif TEMPLATE_NAME == "arbolito"
  rendered_html = rendered_html.sub(%r{<script src="/js/arbolito\.js[^"]*"></script>}) { |tag| "<script>window.FIREBASE_MODE = true;</script>\n    #{tag}" }
end

# Add Firebase JavaScript before closing body tag
script_filename = if TEMPLATE_NAME == "worldcup"
                    "firebase_worldcup_dashboard_script.js"
                  elsif TEMPLATE_NAME == "stickers"
                    "firebase_stickers_dashboard_script.js"
                  elsif TEMPLATE_NAME == "nostalgia"
                    "firebase_nostalgia_dashboard_script.js"
                  else
                    "firebase_dashboard_script.js"
                  end
firebase_script = File.read(File.join(SCRIPT_DIR, script_filename))

scripts = ""
scripts += "\n  <script src=\"/js/stickers-dashboard.js\"></script>" if TEMPLATE_NAME == "stickers"
rendered_html = rendered_html.sub("</body>", "\n#{scripts}\n  <script type=\"module\">\n#{firebase_script}\n  </script>\n</body>")

# Write the output
File.write(OUTPUT_PATH, rendered_html)

puts "✓ Generated Firebase HTML at: #{OUTPUT_PATH}"
puts "  Template: #{TEMPLATE_PATH}"
puts "  Output size: #{rendered_html.bytesize} bytes"
puts ""
puts "=" * 60
