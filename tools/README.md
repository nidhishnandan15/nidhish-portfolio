# tools

## cutout.swift

Removes the background from a photo using the Vision framework's foreground
instance mask — the same segmentation macOS uses for "Remove Background" in
Preview. No model download, no service, and the photo never leaves the machine.

```bash
swift tools/cutout.swift input.jpg output.png        # every foreground subject
swift tools/cutout.swift input.jpg output.png 1      # one instance
```

It prints how many foreground instances it found, which matters when a photo
has several people in it. Crop to the subject first if you want only one person
in the result — that is more reliable than guessing an index.

Then compress, because the PNG will be large:

```bash
magick output.png -trim +repage -bordercolor none -border 8 \
  -strip -quality 82 -define webp:alpha-quality=90 \
  public/portrait-cutout.webp
```

The hero image went from 564 KB as PNG to 60 KB as WebP this way, with the
alpha channel intact.

Requires macOS 14 or later and the Swift toolchain. Used to produce
`public/portrait-cutout.webp`.
