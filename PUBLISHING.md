# Publishing vault updates

Karst-Database contains public copies of cave and regional notes maintained in a personal vault. The owner's local publisher checks for updates every 15 minutes, alongside the digital-garden website, and publishes verified changes directly to the main branch. Pull requests remain available when a separate review is wanted.

## Reading a record

The title and overview come first. Details are grouped by identification, location, access, cave and exploration data, diving, amenities and sources. Regional records include subregions and sites. Surveys, maps, images and notes precede the final references. Empty sections are omitted. Missing information does not imply a negative answer. Ratings, reported measurements and conflicting observations keep their original meaning and units.

The YAML properties remain the machine-readable source. The website uses the same section order and preserves links to the public source. Reduced records retain their approved Markdown and receive the shared layout only when displayed on the website.

## What an update includes

- Eligible cave and regional notes from `1 - Published`, with structured information in frontmatter and references last.
- Only attachments approved for their exact contents and referenced by exported notes.
- Eight approved public summaries that omit sensitive location, route and exploration details. Editing the full vault originals never automatically replaces these summaries.

Full source notes, private rules, attachment identities and detailed reports stay outside this repository. Private folders, the private filename suffix and protected content identities prevent export; renaming a protected file does not grant publication permission.

## When publication stops

A private reference, unapproved attachment, invalid link, changed note with previously reviewed omissions, missing protected identity, unexpected repository edit, or source change during preparation stops the Karst run. These cases require review and never fall back to publishing the full source. Unchanged runs create no commit.

The website retains its own privacy checks and the same reduced versions. Previously approved copies remain in use where a reviewed source needs a new decision. Each publisher has its own 15-minute schedule. Verified new attachment destinations are handed over only while the website is idle and used by its next cycle. The repositories may finish at different times; this is not an atomic deployment.

Checks enforce existing publication decisions and file identities. They do not assess the sensitivity of newly written prose, so sensitive material should stay in Unpublished or a private companion note. New attachments require explicit approval before export.

## Manual updates and review

Ask the vault preparation assistant to **prepare Karst update** for a review branch and pull request, or **publish Karst update** for the same checked automatic path. Scheduled runs use direct publication as authorized by the owner. Detailed local reports explain any held record or attachment.

The scheduled publisher runs on the owner's Windows computer while it is available and has access to the vault and GitHub. It reads the vault without editing the originals.
