// Apple NaturalLanguage (on-device).
// swift nl.swift sentiment <file>        one score per non-empty line, -1 (negative) to 1 (positive)
// swift nl.swift plants <file> <seed...>  nouns ranked by embedding distance to seed words (smaller = closer)
import Foundation
import NaturalLanguage

let args = CommandLine.arguments
guard args.count > 2, let text = try? String(contentsOfFile: args[2], encoding: .utf8) else {
  fputs("usage: swift nl.swift sentiment|plants <file> [seeds]\n", stderr); exit(1)
}
switch args[1] {
case "sentiment":
  let tagger = NLTagger(tagSchemes: [.sentimentScore])
  for line in text.split(separator: "\n").map(String.init) where !line.trimmingCharacters(in: .whitespaces).isEmpty {
    tagger.string = line
    let (tag, _) = tagger.tag(at: line.startIndex, unit: .paragraph, scheme: .sentimentScore)
    print("\(tag?.rawValue ?? "0")\t\(line)")
  }
case "plants":
  guard let embedding = NLEmbedding.wordEmbedding(for: .english) else { fputs("no embedding\n", stderr); exit(1) }
  let seeds = Array(args.dropFirst(3))
  let tagger = NLTagger(tagSchemes: [.lexicalClass])
  tagger.string = text
  var nouns = Set<String>()
  tagger.enumerateTags(in: text.startIndex..<text.endIndex, unit: .word, scheme: .lexicalClass, options: [.omitPunctuation, .omitWhitespace]) { tag, range in
    if tag == .noun { nouns.insert(text[range].lowercased()) }
    return true
  }
  let scored = nouns.map { noun -> (String, Double) in
    let d = seeds.map { embedding.distance(between: noun, and: $0) }.min() ?? 2
    return (noun, d)
  }.sorted { $0.1 < $1.1 }
  for (noun, d) in scored { print(String(format: "%.3f\t%@", d, noun)) }
default:
  fputs("unknown mode\n", stderr); exit(1)
}
