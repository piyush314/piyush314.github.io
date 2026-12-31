require 'nokogiri'

module PublicationArchive
  # Build real fragment links from the years Jekyll Scholar actually rendered.
  # With JavaScript disabled, the complete bibliography and year links still work.
  def publication_archive(markup)
    fragment = Nokogiri::HTML5.fragment(markup)
    years = fragment.css('h2.bibliography').map do |heading|
      year = heading.text.strip
      heading['id'] = "year-#{year}"
      heading['tabindex'] = '-1'
      year
    end
    { 'years' => years, 'html' => fragment.to_html }
  end
end

Liquid::Template.register_filter(PublicationArchive)
