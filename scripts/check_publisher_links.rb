#!/usr/bin/env ruby
# Print exact Lychee exclusions only for links verified here during a publisher
# outage. Diagnostics go to stderr so they never become ignore patterns.
require 'json'
require 'open3'

def fetch(url, *options)
  result, status = Open3.capture2('curl', '--silent', '--show-error', '--location',
                                 '--max-time', '20', '--retry', '2', '--retry-delay', '2',
                                 *options, url)
  abort "Failed to fetch #{url}" unless status.success?
  result
end

# The chapter's DOI resolver and the article's landing page share a publisher.
acm_dois = %w[
  10.1145/3431379.3460651
  10.1145/3332466.3374533
]
citations = acm_dois.to_h { |doi| ["https://doi.org/#{doi}", doi] }.merge(
  'https://doi.org/10.1007/978-3-030-43229-4_46' => '10.1007/978-3-030-43229-4_46',
  'https://www.nature.com/articles/d41586-024-04028-3' => '10.1038/d41586-024-04028-3'
)

pages = Dir.glob('_site/**/*.html').map { |file| File.read(file) }
citations.each do |url, doi|
  next unless pages.any? { |page| page.include?(url) }

  result = fetch(url, '--output', File::NULL, '--write-out', '%{http_code} %{url_effective}')
  code, destination = result.split(' ', 2)
  next if code&.start_with?('2')
  # Only accept ACM's bot challenge after a successful redirect to the exact paper.
  acm = acm_dois.include?(doi)
  if acm
    abort "Unexpected response for #{url}" unless code == '403' && destination == "https://dl.acm.org/doi/#{doi}"
  else
    abort "HTTP #{code} for #{url}" unless code == '503'
  end

  record = JSON.parse(fetch("https://api.crossref.org/works/#{doi}", '--fail')).fetch('message')
  primary = record.dig('resource', 'primary', 'URL')
  expected = if acm
               destination
             elsif url.start_with?('https://doi.org/')
               "https://link.springer.com/#{doi}"
             else
               url
             end
  unless record.fetch('DOI').casecmp?(doi) && primary&.sub(/\Ahttp:/, 'https:') == expected
    abort "Crossref record does not match #{url}"
  end

  warn "::warning::#{url} returned HTTP #{code}. Verified DOI #{doi} via Crossref. Publisher availability is unconfirmed."
  puts "\n^#{Regexp.escape(url)}$"
end
