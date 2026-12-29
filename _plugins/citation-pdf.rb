require "fileutils"

# Scholar expects the article PDF next to its HTML page. Keep the original
# download URL and generate the local copy from that same file on every build.
Jekyll::Hooks.register :site, :post_write do |site|
  site.pages.each do |page|
    source = page.data["citation_pdf"]
    next unless source

    directory = File.dirname(page.destination(site.dest))
    FileUtils.cp(site.in_source_dir(source), File.join(directory, "paper.pdf"))
  end
end
