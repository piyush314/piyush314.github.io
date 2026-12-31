#!/usr/bin/env ruby
# Run after the production build: bundle exec ruby scripts/seo_check.rb [--check-projects] [build_directory]
require 'json'
require 'nokogiri'
require 'open3'
require 'uri'
require 'fileutils'

ORIGIN = 'https://piyushsao.org'
HOST = URI(ORIGIN).host
NEWS = '/news/'
PREPRINT = '/news/announcement_4/'
COMPANIONS = {
  '/publications/amplitude-decoupling/' => [5, 'sao2026-neurips-amplitude.pdf', nil],
  '/publications/parallelfw/' => [6, 'sao2020hpdc-apsp.pdf', '10.1145/3431379.3460651'],
  '/publications/superfw/' => [4, 'sao2020ppopp-apsp.pdf', '10.1145/3332466.3374533']
}.freeze
PROJECT_PAGES = %w[
  /forsee/
  /gauge-floors/
  /ghosts-of-softmax/
  /neumanOpt/
  /random-projection-geometry/
].map { |path| ORIGIN + path }.freeze

def meta(doc, name)
  doc.css("meta[name='#{name}'],meta[property='#{name}']").map { |n| n['content'].to_s.strip }
end

def references(doc)
  # These exact anchors are served by separate GitHub Pages repositories.
  links = doc.css('a[href]').map { |n| n['href'] } - PROJECT_PAGES
  links.concat(doc.css('img[src], script[src], link[rel=stylesheet]').map { |n| n['href'] || n['src'] })
  doc.css('source[srcset], img[srcset]').each do |n|
    links.concat(n['srcset'].split(',').filter_map { |item| item.split.first })
  end
  links + meta(doc, 'og:image') + meta(doc, 'twitter:image')
end

check_projects = ARGV.delete('--check-projects')
abort 'Usage: bundle exec ruby scripts/seo_check.rb [--check-projects] [build_directory]' if ARGV.length > 1
root = File.expand_path(ARGV.first || '_site')
abort "Missing #{root}/sitemap.xml. Run the production build first." unless File.file?("#{root}/sitemap.xml")
map = Nokogiri::XML(File.read("#{root}/sitemap.xml")) { |cfg| cfg.strict.nonet }
urls = map.remove_namespaces!.xpath('/urlset/url/loc').map { |node| node.text.strip }
errors = []
errors << 'Missing or duplicate sitemap URLs' if urls.empty? || urls.uniq != urls
robots = File.read(File.join(root, 'robots.txt')).lines.map { |line| line.split('#', 2).first.to_s.strip }
errors << 'robots.txt blocks crawling' if robots.any? { |line| line.match?(/\ADisallow:\s*\S/i) }
["#{ORIGIN}/", *PROJECT_PAGES].each do |base|
  errors << "robots.txt must list #{base}sitemap.xml once" unless robots.count("Sitemap: #{base}sitemap.xml") == 1
end

docs = {}
Dir.glob('**/*.html', base: root).each do |file|
  path = "/#{file}".sub(%r{/index\.html\z}, '/')
  doc = Nokogiri::HTML5.parse(File.read(File.join(root, file)))
  doc.css('meta[name]').each do |tag|
    next unless %w[robots googlebot].include?(tag['name'].downcase)

    errors << "#{path} blocks indexing" if tag['content'].to_s.match?(/\b(?:noindex|none)\b/i)
  end
  docs[path] = doc unless file.start_with?('assets/')
end
['/', NEWS, PREPRINT, *COMPANIONS.keys, '/404.html'].each { |path| abort "Missing #{path}" unless docs.key?(path) }
(urls - docs.keys.map { |path| ORIGIN + path }).each { |url| errors << "Unexpected sitemap URL #{url}" }

archive_links = docs.flat_map do |path, doc|
  next [] unless path == NEWS || path.match?(%r{\A/blog/(?:page/\d+/)?\z})

  doc.css('a[href]').map { |a| a['href'] }
end
unique = {}
docs.each do |path, doc|
  url = ORIGIN + path
  canonicals = doc.css('link[rel=canonical]').map { |link| link['href'] }
  errors << "#{path} canonical must equal #{url}" unless canonicals == [url]
  errors << "#{path} og:url differs from canonical" unless meta(doc, 'og:url') == [url]
  # jekyll-sitemap omits the error template. Every content page belongs in the sitemap.
  errors << "#{path} missing from sitemap" unless path == '/404.html' || urls.include?(url)
  if path.match?(%r{\A(?:/news/.+|/blog/(?:\d{4}|(?:tag|category)/[^/]+)/)\z}) && !archive_links.include?(path)
    errors << "#{path} missing a canonical link from the news or blog index"
  end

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

COMPANIONS.each do |path, (author_count, filename, expected_doi)|
  paper = docs.fetch(path)
  %w[citation_title citation_author citation_publication_date citation_conference_title citation_pdf_url].each do |key|
    errors << "#{path} missing #{key}" if meta(paper, key).all?(&:empty?)
  end
  errors << "#{path} expected #{author_count} authors" unless meta(paper, 'citation_author').uniq.size == author_count
  if path == '/publications/amplitude-decoupling/'
    errors << 'Missing readable NeurIPS abstract' if paper.at_css('#paper .prose')&.text.to_s.strip.empty?
  elsif expected_doi && meta(paper, 'citation_doi') != [expected_doi]
    errors << "Incorrect DOI for #{path}"
  end
  meta(paper, 'citation_pdf_url').each do |pdf|
    name = pdf.delete_prefix(ORIGIN + path)
    valid = pdf.start_with?(ORIGIN + path) && name.match?(/\A[^\/?#]+\.pdf\z/i) && File.file?(root + path + name)
    errors << "#{path} citation_pdf_url must point to a PDF in the same directory" unless valid
    original = root + '/assets/pdf/publications/' + filename
    if valid && (!File.file?(original) || !FileUtils.compare_file(original, root + path + name))
      errors << "#{path} citation PDF does not match the original paper"
    end
  end
end

if check_projects
  PROJECT_PAGES.each do |base|
    [base, "#{base}sitemap.xml"].each do |url|
      response, status = Open3.capture2('curl', '--silent', '--show-error', '--max-time', '20', '--retry', '2',
                                       '--write-out', "\n%{http_code}", url)
      body, _, code = response.rpartition("\n")
      unless status.success? && code == '200'
        errors << "Expected HTTP 200 from #{url}, got #{code}"
        next
      end
      if url == base
        page = Nokogiri::HTML5.parse(body)
        errors << "#{base} wrong canonical" unless page.css('link[rel=canonical]').map { |n| n['href'] } == [base]
        errors << "#{base} wrong og:url" unless meta(page, 'og:url') == [base]
      else
        xml = Nokogiri::XML(body) { |cfg| cfg.strict.nonet }
        locations = xml.remove_namespaces!.xpath('/urlset/url/loc').map { |n| n.text.strip }
        errors << "#{url} missing homepage or duplicate URLs" unless locations.include?(base) && locations.uniq == locations
        locations.each do |loc|
          errors << "#{url} unexpected URL #{loc}" unless loc.start_with?(base) && !loc.end_with?('/index.html')
        end
      end
    rescue Nokogiri::XML::SyntaxError => e
      errors << "Invalid sitemap #{url} (#{e.message})"
    end
  end
end

abort errors.uniq.join("\n") unless errors.empty?
puts "SEO checks passed for #{docs.size} pages and #{urls.size} sitemap URLs."
