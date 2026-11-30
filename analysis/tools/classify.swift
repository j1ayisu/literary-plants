// Apple Vision image classification (on-device). Usage: swift classify.swift <image> [topN]
import Foundation
import Vision
import AppKit

let args = CommandLine.arguments
guard args.count > 1, let image = NSImage(contentsOfFile: args[1]),
      let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
  fputs("usage: swift classify.swift <image> [topN]\n", stderr); exit(1)
}
let top = args.count > 2 ? Int(args[2]) ?? 15 : 15
let request = VNClassifyImageRequest()
try VNImageRequestHandler(cgImage: cg).perform([request])
for o in (request.results ?? []).sorted(by: { $0.confidence > $1.confidence }).prefix(top) {
  print(String(format: "%.3f\t%@", o.confidence, o.identifier))
}
