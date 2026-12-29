#!/usr/bin/env ruby
# Run after the production build: bundle exec ruby scripts/seo_check.rb [build_directory]
require 'json'
require 'nokogiri'
require 'uri'
require 'fileutils'

ORIGIN = 'https://piyushsao.org'
HOST = URI(ORIGIN).host
ARCHIVE = %r{\A/blog/(?:\d{4}|(?:tag|category)/[^/]+)/\z}
NEWS = '/news/'
PREPRINT = '/news/announcement_4/'
COMPANION = '/publications/amplitude-decoupling/'

def meta(doc, name)
  doc.css("meta[name='#{name}'],meta[property='#{name}']").map { |n| n['content'].to_s.strip }
end

def references(doc)
  links = doc.css('a[href], img[src], script[src], link[rel=stylesheet]').map { |n| n['href'] || n['src'] }
  doc.css('source[srcset], img[srcset]').each do |n|
    links.concat(n['srcset'].split(',').filter_map { |item| item.split.first })
  end
  links + meta(doc, 'og:image') + meta(doc, 'twitter:image')
end

abort 'Usage: bundle exec ruby scripts/seo_check.rb [build_directory]' if ARGV.length > 1
root = File.expand_path(ARGV.first || '_site')
abort "Missing #{root}/sitemap.xml. Run the production build first." unless File.file?("#{root}/sitemap.xml")
map = Nokogiri::XML(File.read("#{root}/sitemap.xml")) { |cfg| cfg.strict.nonet }
urls = map.remove_namespaces!.xpath('/urlset/url/loc').map { |node| node.text.strip }
errors = []
errors << 'Missing or duplicate sitemap URLs' if urls.empty? || urls.uniq != urls
docs = {}
Dir.glob('**/*.html', base: root).each do |file|
  next if file.start_with?('assets/')

  path = "/#{file}".sub(%r{/index\.html\z}, '/')
  docs[path] = Nokogiri::HTML5.parse(File.read(File.join(root, file)))
end
['/', NEWS, PREPRINT, COMPANION, '/404.html'].each { |path| abort "Missing #{path}" unless docs.key?(path) }
(urls - docs.keys.map { |path| ORIGIN + path }).each { |url| errors << "Unexpected sitemap URL #{url}" }

# Full news posts have internal title links in the archive. Inline blurbs do not.
posts = docs[NEWS].css('.news a.news-title').map { |a| a['href'] }
unique = {}
docs.each do |path, doc|
  url = ORIGIN + path
  canonicals = doc.css('link[rel=canonical]').map { |link| link['href'] }
  errors << "#{path} canonical must equal #{url}" unless canonicals == [url]
  errors << "#{path} og:url differs from canonical" unless meta(doc, 'og:url') == [url]
  noindex = meta(doc, 'robots').any? { |content| content.match?(/\bnoindex\b/i) }
  inline = path.start_with?(NEWS) && path != NEWS && !posts.include?(path)
  excluded = inline || path == '/404.html' || path.match?(ARCHIVE)
  errors << "#{path} unexpected robots directive" unless noindex == excluded
  errors << "#{path} sitemap and indexing disagree" if urls.include?(url) == noindex

  unless noindex
    errors << "#{path} needs one H1" unless doc.css('h1').size == 1
    desc = meta(doc, 'description')
    errors << "#{path} inconsistent social descriptions" unless %w[og:description twitter:description].all? { |tag| meta(doc, tag) == desc }
    { 'title' => doc.css('head title').map { |n| n.text.strip }, 'description' => meta(doc, 'description') }.each do |key, values|
      if values.length != 1 || values.first.empty?
        errors << "#{path} needs one nonempty #{key}"
        next
      end
      id = [key, values.first.downcase.gsub(/\s+/, ' ')]
      errors << "#{path} duplicate #{key} with #{unique[id]}" if unique.key?(id)
      unique[id] = path
    end
  end

  blocks = doc.css('script[type="application/ld+json"]')
  errors << "#{path} missing JSON-LD" if blocks.empty?
  blocks.each do |block|
    JSON.parse(block.content)
  rescue JSON::ParserError => e
    errors << "#{path} invalid JSON-LD (#{e.message})"
  end

  references(doc).uniq.each do |value|
    next if value.match?(/\A(?:mailto|tel|data|javascript):/i)
    if value.strip.empty?
      errors << "#{path} empty link"
      next
    end
    target = URI.join(url, value)
    next unless target.host == HOST

    file = File.expand_path(URI::DEFAULT_PARSER.unescape(target.path), '/')
    file = File.join(file, 'index.html') if File.directory?(root + file)
    errors << "#{path} missing local target #{value}" unless File.file?(root + file)
    fragment = URI::DEFAULT_PARSER.unescape(target.fragment.to_s)
    destination = docs[file.sub(%r{/index\.html\z}, '/')]
    next if fragment.empty? || !destination

    unless destination.at_xpath('//*[@id=$id or @name=$id]', nil, { 'id' => fragment })
      errors << "#{path} missing fragment #{value}"
    end
  rescue URI::Error
    errors << "#{path} invalid URL #{value}"
  end
end

rows = docs[NEWS].css('.news tr').select { |row| row.text.include?('Ghosts of Softmax') }
errors << 'Homepage footer is missing its privacy link' unless docs['/'].at_css('footer a[href="/privacy/"]')
preprint = rows.find { |row| row.at_css("a[href='#{PREPRINT}']") }
press = rows.find { |row| row.at_css('a[href^="https://alphasignal.ai/paper/"]') }
errors << 'Expected separate Ghosts of Softmax preprint and AlphaSignal rows' unless preprint && press && preprint != press
errors << 'Ghosts of Softmax must stay in the sitemap' unless urls.include?(ORIGIN + PREPRINT)

paper = docs[COMPANION]
%w[citation_title citation_author citation_publication_date citation_conference_title citation_pdf_url].each do |key|
  errors << "#{COMPANION} missing #{key}" if meta(paper, key).all?(&:empty?)
end
errors << 'Expected all five NeurIPS authors' unless meta(paper, 'citation_author').uniq.size == 5
errors << 'Missing readable NeurIPS abstract' if paper.at_css('#paper .prose')&.text.to_s.strip.empty?
meta(paper, 'citation_pdf_url').each do |pdf|
  name = pdf.delete_prefix(ORIGIN + COMPANION)
  valid = pdf.start_with?(ORIGIN + COMPANION) && name.match?(/\A[^\/?#]+\.pdf\z/i) && File.file?(root + COMPANION + name)
  errors << "#{COMPANION} citation_pdf_url must point to a PDF in the same directory" unless valid
  original = root + '/assets/pdf/publications/sao2026-neurips-amplitude.pdf'
  if valid && (!File.file?(original) || !FileUtils.compare_file(original, root + COMPANION + name))
    errors << 'NeurIPS citation PDF does not match the original paper'
  end
end
abort errors.uniq.join("\n") unless errors.empty?
puts "SEO checks passed for #{docs.size} pages and #{urls.size} sitemap URLs."
