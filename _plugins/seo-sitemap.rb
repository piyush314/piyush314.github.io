require "nokogiri"

# Undated projects inherit site.time. Keep their URLs but omit that artificial
# lastmod value. Explicit dates and last_modified_at remain authoritative.
Jekyll::Hooks.register :pages, :post_render do |page|
  next unless page.url == "/sitemap.xml"

  site = page.site
  projects = site.collections["projects"]
  next unless projects

  root = site.config["url"].to_s.chomp("/") + site.config["baseurl"].to_s.chomp("/")
  undated = projects.docs.filter_map do |doc|
    next if doc.data["last_modified_at"] || !doc.date.equal?(site.time)

    root + doc.url.sub(%r{/index\.html\z}, "/")
  end
  next if undated.empty?

  xml = Nokogiri::XML(page.output) { |config| config.strict.nonet }
  xml.css("url > lastmod").each do |node|
    node.remove if undated.include?(node.parent.at_css("loc").text)
  end
  page.output = xml.to_xml
end
