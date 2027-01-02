# Covers the game or minimizes it, comes back, and looks at the screen as fast as it can. Prints how much of each picture differs from the settled one.
param([string]$How = 'cover', [int]$Sec = 10, [string]$Shots = '', [string]$Name = 'Duo Supremacy')
Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing @'
using System; using System.Collections.Generic; using System.Diagnostics; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices; using System.Threading; using System.Windows.Forms;
public static class Back {
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int n); [DllImport("user32.dll")] static extern void keybd_event(byte k, byte s, int f, int e); [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h);
  static Bitmap Shot(Rectangle b) { var p = new Bitmap(b.Width, b.Height, PixelFormat.Format32bppRgb); using (var g = Graphics.FromImage(p)) g.CopyFromScreen(b.X, b.Y, 0, 0, b.Size); return p; }
  static int[] Small(Bitmap p) { var d = p.LockBits(new Rectangle(0, 0, p.Width, p.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppRgb); var o = new List<int>(); for (int y = 4; y < p.Height; y += 12) for (int x = 4; x < p.Width; x += 12) o.Add(Marshal.ReadInt32(d.Scan0, y * d.Stride + x * 4)); p.UnlockBits(d); return o.ToArray(); }
  static double Diff(int[] a, int[] b) { int n = 0; for (int i = 0; i < a.Length; i++) { int q = 0; for (int s = 0; s < 24; s += 8) q = Math.Max(q, Math.Abs((a[i] >> s & 255) - (b[i] >> s & 255))); if (q > 24) n++; } return 100.0 * n / a.Length; }
  static double Flat(int[] a) { var c = new Dictionary<int, int>(); int m = 0; foreach (var v in a) { int k = v & 0xf0f0f0, n; c.TryGetValue(k, out n); c[k] = ++n; if (n > m) m = n; } return 100.0 * m / a.Length; }
  public static void Go(string how, int sec, string shots, string name) {
    Process g = null; foreach (var p in Process.GetProcesses()) if (p.ProcessName == name && p.MainWindowHandle != IntPtr.Zero) g = p; var h = g.MainWindowHandle; var b = Screen.PrimaryScreen.Bounds; var before = Small(Shot(b)); bool zoomed = IsZoomed(h);
    Form f = null; if (how == "min") ShowWindow(h, 6); else { f = new Form { FormBorderStyle = FormBorderStyle.None, BackColor = Color.FromArgb(200, 30, 200), StartPosition = FormStartPosition.Manual, Bounds = b, TopMost = true }; f.Show(); f.Activate(); }
    var t = Stopwatch.StartNew(); while (t.ElapsedMilliseconds < sec * 1000) { Application.DoEvents(); Thread.Sleep(20); }
    double away = Diff(before, Small(Shot(b))); if (f != null) f.TopMost = false; keybd_event(0x12, 0, 0, 0); t.Restart(); if (how == "min") ShowWindow(h, 9); SetForegroundWindow(h); if (f != null) f.SendToBack(); keybd_event(0x12, 0, 2, 0);
    var at = new List<long>(); var l = new List<Bitmap>(); while (t.ElapsedMilliseconds < 1500 && l.Count < 60) { at.Add(t.ElapsedMilliseconds); l.Add(Shot(b)); Application.DoEvents(); }
    Thread.Sleep(1200); var end = Small(Shot(b)); string o = ""; long ready = 0; for (int i = 0; i < l.Count; i++) { var s = Small(l[i]); double d = Diff(s, end); if (d > 4) ready = i + 1 < l.Count ? at[i + 1] : 9999; if (i < 14 || d > 4) o += " " + at[i] + "ms:" + d.ToString("0") + "%" + (Flat(s) > 85 ? "(blank)" : ""); if (shots != "" && i < 12) l[i].Save(shots + "-" + i.ToString("00") + "-" + at[i] + ".png"); }
    Console.WriteLine("while away " + away.ToString("0") + "% other; settled after " + ready + " ms; before and after differ " + Diff(before, end).ToString("0.0") + "%; pictures " + l.Count + ":" + o); if (f != null) f.Close();
  }
}
'@
[Back]::Go($How, $Sec, $Shots, $Name)
