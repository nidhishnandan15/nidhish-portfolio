// Subject cut-out using the Vision framework's foreground instance mask —
// the same segmentation macOS uses for "Remove Background" in Preview.
//
// Usage: swift cutout.swift <input> <output.png> [instanceIndex]
//
// Writes a PNG with a real alpha channel. Prints how many foreground
// instances were found so the right one can be picked when a photo has
// several people in it.

import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
guard args.count >= 3 else {
    FileHandle.standardError.write("usage: cutout <input> <output.png> [instanceIndex]\n".data(using: .utf8)!)
    exit(2)
}

let inputURL = URL(fileURLWithPath: args[1])
let outputURL = URL(fileURLWithPath: args[2])
let wantedIndex: Int? = args.count >= 4 ? Int(args[3]) : nil

guard let nsImage = NSImage(contentsOf: inputURL),
      let tiff = nsImage.tiffRepresentation,
      let bitmap = NSBitmapImageRep(data: tiff),
      let cgImage = bitmap.cgImage else {
    FileHandle.standardError.write("could not read image\n".data(using: .utf8)!)
    exit(1)
}

let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])

do {
    try handler.perform([request])
} catch {
    FileHandle.standardError.write("vision failed: \(error)\n".data(using: .utf8)!)
    exit(1)
}

guard let observation = request.results?.first else {
    FileHandle.standardError.write("no foreground subject found\n".data(using: .utf8)!)
    exit(1)
}

let instances = observation.allInstances
print("instances found: \(instances.count) -> \(Array(instances))")

// Default to every instance; a specific one can be requested.
var selected = instances
if let idx = wantedIndex {
    guard instances.contains(idx) else {
        FileHandle.standardError.write("instance \(idx) not present\n".data(using: .utf8)!)
        exit(1)
    }
    selected = IndexSet(integer: idx)
}

do {
    let buffer = try observation.generateMaskedImage(
        ofInstances: selected,
        from: handler,
        croppedToInstancesExtent: false
    )
    let ciImage = CIImage(cvPixelBuffer: buffer)
    let context = CIContext()
    guard let out = context.createCGImage(ciImage, from: ciImage.extent) else {
        FileHandle.standardError.write("could not render result\n".data(using: .utf8)!)
        exit(1)
    }
    let rep = NSBitmapImageRep(cgImage: out)
    guard let png = rep.representation(using: .png, properties: [:]) else {
        FileHandle.standardError.write("could not encode png\n".data(using: .utf8)!)
        exit(1)
    }
    try png.write(to: outputURL)
    print("wrote \(outputURL.path) (\(out.width)x\(out.height))")
} catch {
    FileHandle.standardError.write("masking failed: \(error)\n".data(using: .utf8)!)
    exit(1)
}
