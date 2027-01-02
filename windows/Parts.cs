// Small updates: a changed file is put together from the pieces this PC already has, and only the missing pieces are fetched.
// tools/parts.js cuts every published file the same way and writes the list: parts/<file>.txt. Without a list, or if anything doesn't fit, the caller fetches the whole file.
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Threading;
using System.Threading.Tasks;

namespace Duo {
public static class Parts {
  static readonly uint[] Gear = Table();
  static uint[] Table() { var g = new uint[256]; uint s = 0x9E3779B9; for (int i = 0; i < 256; i++) { s ^= s << 13; s ^= s >> 17; s ^= s << 5; g[i] = s; } return g; }
  public static string Print(byte[] b, int at, int n) { using (var h = SHA256.Create()) return string.Concat(h.ComputeHash(b, at, n).Take(6).Select(x => x.ToString("x2"))); }

  // A cut falls where the last bytes look a certain way, so a change in one place leaves all other pieces as they were. About 5 KB each. Must stay the same as in tools/parts.js.
  public static List<int[]> Cut(byte[] b) {
    var o = new List<int[]>(); uint h = 0; int a = 0;
    for (int i = 0; i < b.Length; i++) { h = (h << 1) + Gear[b[i]]; int n = i - a; if (n >= 1024 && (h & 0xFFF00000) == 0 || n >= 32768) { o.Add(new[] { a, i + 1 - a }); a = i + 1; h = 0; } }
    if (a < b.Length) o.Add(new[] { a, b.Length - a }); return o;
  }

  // The new file, or null if fetching it whole is better. 'want' is its fingerprint if the caller knows it.
  public static async Task<byte[]> Build(HttpClient raw, string url, string list, byte[] old, string want, Action<long> count) {
    var l = list.Split(new[] { '\n' }, StringSplitOptions.RemoveEmptyEntries); var head = l[0].Split(' '); if (head.Length != 4 || head[0] != "duo-parts" || head[1] != "1") return null;
    int size = int.Parse(head[2]); if (size <= 0 || size > 200000000 || want != null && head[3] != want) return null;
    var have = new Dictionary<string, int[]>(); foreach (var c in Cut(old)) have[Print(old, c[0], c[1])] = c;
    var to = new byte[size]; int at = 0; var miss = new List<int[]>(); long need = 0;
    foreach (var line in l.Skip(1)) {
      var w = line.Split(' '); int n = int.Parse(w[1]); if (n <= 0 || at + n > size) return null;
      if (have.TryGetValue(w[0], out var c) && c[1] == n) Buffer.BlockCopy(old, c[0], to, at, n);
      else { var m = miss.LastOrDefault(); if (m != null && at - m[1] < 4096) { need += at + n - m[1]; m[1] = at + n; } else { miss.Add(new[] { at, at + n }); need += n; } }
      at += n;
    }
    if (at != size || need > size * .4) return null; // whole files travel packed, so beyond this they are quicker
    using (var gate = new SemaphoreSlim(6)) await Task.WhenAll(miss.Select(async m => {
      await gate.WaitAsync(); try {
        var q = new HttpRequestMessage(HttpMethod.Get, url); q.Headers.Range = new RangeHeaderValue(m[0], m[1] - 1);
        using (var r = await raw.SendAsync(q, HttpCompletionOption.ResponseHeadersRead)) {
          if (r.StatusCode != HttpStatusCode.PartialContent || r.Content.Headers.ContentEncoding.Count > 0 || r.Content.Headers.ContentRange?.From != m[0] || r.Content.Headers.ContentRange.Length != size) throw new Exception("no pieces to be had");
          var b = await r.Content.ReadAsByteArrayAsync(); if (b.Length != m[1] - m[0]) throw new Exception("a piece is not whole"); Buffer.BlockCopy(b, 0, to, m[0], b.Length); count(b.Length);
        }
      } finally { gate.Release(); }
    }));
    return Print(to, 0, size) == head[3] ? to : null;
  }
}
}
