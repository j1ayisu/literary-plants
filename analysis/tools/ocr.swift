// Apple Vision OCR (on-device). Usage: swift ocr.swift <image> [--no-correction]
import Foundation
import Vision
import AppKit

let args = CommandLine.arguments
guard args.count > 1, let image = NSImage(contentsOfFile: args[1]),
      let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
  fputs("usage: swift ocr.swift <image> [--no-correction]\n", stderr); exit(1)
}
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.recognitionLanguages = ["en-US"]
request.usesLanguageCorrection = !args.contains("--no-correction")
try VNImageRequestHandler(cgImage: cg).perform([request])
// Reading order: top to bottom, then left to right.
let lines = (request.results ?? []).sorted {
  abs($0.boundingBox.midY - $1.boundingBox.midY) > 0.01 ? $0.boundingBox.midY > $1.boundingBox.midY : $0.boundingBox.minX < $1.boundingBox.minX
}
for line in lines {
  if let best = line.topCandidates(1).first { print(String(format: "%.2f\t%@", best.confidence, best.string)) }
}
