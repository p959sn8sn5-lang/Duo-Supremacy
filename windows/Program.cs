// Duo Supremacy for Windows: the same packed game as the home screen version, in its own window.
// The page is shown by WebView2, which is part of Windows 11. Everything needed to play is inside this program, so it works offline.
// Kept in %LOCALAPPDATA%\DuoSupremacy: game\ (the game's files, packed by Windows), browser\ (campaigns), saves\ (a second copy of the campaigns), window.txt.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Duo {
static class Program {
  public static readonly string Home = Environment.GetEnvironmentVariable("DUO_HOME") ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "DuoSupremacy");
  static readonly string Lib = Path.Combine(Home, "lib-" + Assembly.GetExecutingAssembly().GetName().Version);
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);

  [STAThread] static void Main() {
    using (var one = new Mutex(true, "DuoSupremacy.game", out bool first)) {
      if (!first) { // Already open: bring that window to the front.
        foreach (var p in Process.GetProcessesByName(Process.GetCurrentProcess().ProcessName)) if (p.MainWindowHandle != IntPtr.Zero) { if (IsIconic(p.MainWindowHandle)) ShowWindow(p.MainWindowHandle, 9); SetForegroundWindow(p.MainWindowHandle); }
        return;
      }
      try {
        Unzip("lib.zip", Lib);
        AppDomain.CurrentDomain.AssemblyResolve += (s, e) => { var f = Path.Combine(Lib, new AssemblyName(e.Name).Name + ".dll"); return File.Exists(f) ? Assembly.LoadFrom(f) : null; };
        Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
        Run();
      } catch (Exception e) { Log(e); MessageBox.Show("Duo Supremacy could not start.\n\n" + e.Message, "Duo Supremacy", MessageBoxButtons.OK, MessageBoxIcon.Error); }
    }
  }
  // On its own, so that the WebView2 files are only looked for after they are unpacked.
  static void Run() { CoreWebView2Environment.SetLoaderDllFolderPath(Lib); Application.Run(new Window()); }

  public static Stream Inside(string name) => Assembly.GetExecutingAssembly().GetManifestResourceStream(name);
  // Unpacks beside the goal and renames, so a half unpacked folder is never used.
  public static void Unzip(string name, string to) {
    if (Directory.Exists(to)) return; var tmp = to + ".part"; if (Directory.Exists(tmp)) Directory.Delete(tmp, true); Directory.CreateDirectory(tmp);
    using (var z = new ZipArchive(Inside(name))) foreach (var e in z.Entries) { var f = Path.Combine(tmp, e.FullName.Replace('/', '\\')); Directory.CreateDirectory(Path.GetDirectoryName(f)); using (var i = e.Open()) using (var o = File.Create(f)) i.CopyTo(o); }
    Directory.Move(tmp, to);
  }
  public static void Log(object o) { try { Directory.CreateDirectory(Home); var f = Path.Combine(Home, "log.txt"); if (File.Exists(f) && new FileInfo(f).Length > 200000) File.Delete(f); File.AppendAllText(f, DateTime.Now.ToString("s") + " " + o + "\r\n"); } catch { } }
  public static string Read(string f) { try { return File.ReadAllText(Path.Combine(Home, f)).Trim(); } catch { return ""; } }
  public static void Write(string f, string t) { var p = Path.Combine(Home, f); Directory.CreateDirectory(Path.GetDirectoryName(p)); File.WriteAllText(p + ".part", t, new UTF8Encoding(false)); File.Copy(p + ".part", p, true); File.Delete(p + ".part"); }
}

// The game's files: one folder per version. state.txt = version, a space, and when it was published (seconds).
static class Files {
  static readonly string Site = Environment.GetEnvironmentVariable("DUO_SITE") ?? "https://p959sn8sn5-lang.github.io/Duo-Supremacy/";
  static string Dir(string v) => Path.Combine(Program.Home, "game", v);
  public static string Version, Ready; static long when;
  public static string Folder => Dir(Version);

  public static void Start() {
    string mine; using (var r = new StreamReader(Program.Inside("payload.zip"))) using (var z = new ZipArchive(r.BaseStream)) using (var t = new StreamReader(z.GetEntry("version.txt").Open())) mine = t.ReadToEnd().Trim();
    var m = mine.Split(' '); var s = Program.Read("state.txt").Split(' ');
    if (s.Length == 2 && long.TryParse(s[1], out when) && when >= long.Parse(m[1]) && File.Exists(Path.Combine(Dir(s[0]), "index.html"))) Version = s[0];
    else { Program.Unzip("payload.zip", Dir(m[0])); if (s[0] != "" && s[0] != m[0]) Carry(Dir(s[0]), Dir(m[0])); Version = m[0]; when = long.Parse(m[1]); Program.Write("state.txt", mine); }
    try { foreach (var d in Directory.GetDirectories(Path.Combine(Program.Home, "game"))) if (Path.GetFileName(d) != Version) Directory.Delete(d, true); } catch { }
  }
  // A newer program doesn't hold all the music. What the older version had comes along, and is looked over at the next Look.
  static void Carry(string from, string to) {
    try { if (!Directory.Exists(from)) return; foreach (var f in Directory.GetFiles(from, "*.js", SearchOption.AllDirectories)) { var n = Path.Combine(to, f.Substring(from.Length + 1)); if (File.Exists(n)) continue; Directory.CreateDirectory(Path.GetDirectoryName(n)); if (!CreateHardLink(n, f, IntPtr.Zero)) File.Copy(f, n); } Program.Write("carried.txt", "1"); } catch (Exception e) { Program.Log("carry: " + e.Message); }
  }
  static string Print(byte[] b) => Parts.Print(b, 0, b.Length); static long got;

  // Looks at the game's web address. sw.js there names the version and every picture and music file with its fingerprint. Only what changed is downloaded. True = a new version is ready.
  public static async Task<bool> Look() {
    ServicePointManager.DefaultConnectionLimit = 8; got = 0;
    using (var web = new HttpClient(new HttpClientHandler { AutomaticDecompression = DecompressionMethods.GZip }) { Timeout = TimeSpan.FromMinutes(10) }) using (var raw = new HttpClient { Timeout = TimeSpan.FromMinutes(5) }) {
      web.DefaultRequestHeaders.CacheControl = new System.Net.Http.Headers.CacheControlHeaderValue { NoCache = true };
      var r = await web.GetAsync(Site + "sw.js?t=" + DateTime.UtcNow.Ticks); r.EnsureSuccessStatusCode(); var sw = await r.Content.ReadAsStringAsync();
      var v = Regex.Match(sw, "'duo-([0-9a-f]{12})'").Groups[1].Value; var at = (r.Content.Headers.LastModified ?? DateTimeOffset.MinValue).ToUnixTimeSeconds(); if (v == "") throw new Exception("no version in sw.js");
      var songs = Regex.Matches(Regex.Match(sw, @"const SONGS = \[(.*?)\]").Groups[1].Value, "\"((?:art|music)/[\\w-]+\\.js)\\?v=([0-9a-f]{12})\"").Cast<Match>().ToDictionary(x => x.Groups[1].Value, x => x.Groups[2].Value);
      if (v == Ready) return false;
      if (v == Version) {
        var check = Program.Read("carried.txt") != ""; foreach (var s in songs) { var f = Local(Folder, s.Key); if (!File.Exists(f) || check && Print(File.ReadAllBytes(f)) != s.Value) Put(f, await Get(web, s.Key, s.Value)); }
        if (check) File.Delete(Path.Combine(Program.Home, "carried.txt")); return false;
      }
      if (at <= when) return false;
      var to = Dir(v) + ".part"; Directory.CreateDirectory(to);
      var page = await Better(web, raw, "index.html", v, File.ReadAllBytes(Path.Combine(Folder, "index.html")), null) ?? await web.GetByteArrayAsync(Site + "?v=" + v); if (!Encoding.UTF8.GetString(page).Contains("\"" + v + "\"")) throw new Exception("page and version differ"); Put(Path.Combine(to, "index.html"), page);
      foreach (var s in songs) {
        var f = Local(to, s.Key); if (File.Exists(f) && Print(File.ReadAllBytes(f)) == s.Value) continue; var old = Local(Folder, s.Key); byte[] b = File.Exists(old) ? File.ReadAllBytes(old) : null;
        if (b != null && Print(b) == s.Value) { Directory.CreateDirectory(Path.GetDirectoryName(f)); if (File.Exists(f)) File.Delete(f); if (!CreateHardLink(f, old, IntPtr.Zero)) Put(f, b); } // the same file under two names: nothing is written again
        else Put(f, (b == null ? null : await Better(web, raw, s.Key, s.Value, b, s.Value)) ?? await Get(web, s.Key, s.Value));
      }
      if (Directory.Exists(Dir(v))) Directory.Delete(Dir(v), true); Directory.Move(to, Dir(v)); Ready = v; when = at; Program.Write("state.txt", v + " " + at); Program.Log("new version " + v + ", " + got / 1024 + " KB in pieces"); return true;
    }
  }
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool CreateHardLink(string to, string from, IntPtr no);
  // Only the changed pieces of a file. Null = fetch it whole.
  static async Task<byte[]> Better(HttpClient web, HttpClient raw, string f, string v, byte[] old, string want) {
    try { var l = await web.GetAsync(Site + "parts/" + f + ".txt?v=" + v); if (!l.IsSuccessStatusCode) return null; return await Parts.Build(raw, Site + f + "?v=" + v, await l.Content.ReadAsStringAsync(), old, want, n => Interlocked.Add(ref got, n)); }
    catch (Exception e) { Program.Log("pieces of " + f + ": " + e.Message); return null; }
  }
  // Windows keeps the game's own files packed and unpacks them as they are read: same pictures and sounds, less room. Campaigns (browser\ and saves\) are never touched.
  public static void Slim() {
    try {
      var all = new DirectoryInfo(Folder).GetFiles("*", SearchOption.AllDirectories); var now = Version + " " + all.Length; if (Program.Read("slim.txt") == now) return;
      var p = Process.Start(new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, "compact.exe"), "/c /i /q /exe:lzx /s:\"" + Folder + "\" *") { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true }); try { p.PriorityClass = ProcessPriorityClass.Idle; } catch { }
      var t = p.StandardOutput.ReadToEnd(); p.WaitForExit(); Program.Log("packed: " + Regex.Replace(t, "\\s+", " ").Trim()); Program.Write("slim.txt", now); // not tried again for this version, also if the disk can't do it
    } catch (Exception e) { Program.Log("packing: " + e.Message); }
  }
  static string Local(string d, string f) => Path.Combine(d, f.Replace('/', '\\'));
  static async Task<byte[]> Get(HttpClient web, string f, string print) { var b = await web.GetByteArrayAsync(Site + f + "?v=" + print); if (Print(b) != print) throw new Exception(f + " is not whole"); return b; }
  static void Put(string f, byte[] b) { Directory.CreateDirectory(Path.GetDirectoryName(f)); File.WriteAllBytes(f + ".new", b); if (File.Exists(f)) File.Delete(f); File.Move(f + ".new", f); }
}

class Window : Form {
  // The campaigns belong to this address. Never change it. (.example can never be a real site.)
  const string Host = "duo-supremacy.example", Url = "https://" + Host + "/index.html";
  readonly WebView2 view = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(10, 20, 25), Visible = false };
  readonly Label wait = new Label { Dock = DockStyle.Fill, Text = "Duo Supremacy", ForeColor = Color.FromArgb(240, 184, 90), Font = new Font("Segoe UI", 26), TextAlign = ContentAlignment.MiddleCenter };
  readonly System.Windows.Forms.Timer often = new System.Windows.Forms.Timer { Interval = 120000 };
  bool full, closing, done, wantFull, first = true; FormWindowState before; int slot; string last = "";
  [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int a, ref int v, int n);

  // Draw with the graphics card, and with the stronger one if there are two. If the card's driver gives up twice in one evening, the next start leaves the choice to Windows (card.txt: plain).
  static string Card => Program.Read("card.txt") == "plain" ? "" : "--force_high_performance_gpu"; int falls;

  public Window() {
    Text = "Duo Supremacy"; BackColor = Color.FromArgb(10, 20, 25); MinimumSize = new Size(640, 480); Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); AutoScaleMode = AutoScaleMode.None;
    var area = Screen.PrimaryScreen.WorkingArea; StartPosition = FormStartPosition.Manual; Bounds = new Rectangle(area.X + area.Width / 10, area.Y + area.Height / 12, area.Width * 4 / 5, area.Height * 5 / 6); WindowState = FormWindowState.Maximized;
    var w = Program.Read("window.txt").Split(' '); if (w.Length == 6) try { var n = w.Select(int.Parse).ToArray(); var b = new Rectangle(n[0], n[1], n[2], n[3]); if (Screen.AllScreens.Any(s => Rectangle.Intersect(s.WorkingArea, b).Width > 200 && Rectangle.Intersect(s.WorkingArea, b).Height > 120)) { Bounds = b; WindowState = n[4] == 1 ? FormWindowState.Maximized : FormWindowState.Normal; } wantFull = n[5] == 1; } catch { }
    Controls.Add(view); Controls.Add(wait); Load += async (s, e) => await Open(); FormClosing += Going; often.Tick += (s, e) => Ask("duoApp.save()");
  }
  protected override void OnHandleCreated(EventArgs e) { base.OnHandleCreated(e); int on = 1; try { DwmSetWindowAttribute(Handle, 20, ref on, 4); } catch { } }

  async Task Open() {
    try {
      await Task.Run(() => Files.Start());
      CoreWebView2Environment env;
      try { env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Home, "browser"), new CoreWebView2EnvironmentOptions(Card + (Environment.GetEnvironmentVariable("DUO_HOME") != null ? " --remote-debugging-port=9222" : ""))); }
      catch (WebView2RuntimeNotFoundException) {
        if (MessageBox.Show(this, "This PC is missing a free part of Windows from Microsoft, called WebView2, that the game needs.\n\nOpen Microsoft's page to get it? Afterwards, start the game again.", "Duo Supremacy", MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes) Out("https://go.microsoft.com/fwlink/p/?LinkId=2124703");
        done = true; Close(); return;
      }
      await view.EnsureCoreWebView2Async(env); var c = view.CoreWebView2; Tidy(c);
      // An empty page is the game's own second window, for another monitor. Every other address goes to the normal browser.
      c.NewWindowRequested += async (s, e) => {
        if (e.Uri != "" && e.Uri != "about:blank") { e.Handled = true; Out(e.Uri); return; }
        var wait = e.GetDeferral(); try { if (second != null) second.Close(); second = new Second(); second.FormClosed += (x, y) => { if (second == x) second = null; }; second.Show(); e.NewWindow = await second.Ready(env); } catch (Exception x) { Program.Log(x); if (second != null) second.Close(); } finally { e.Handled = true; wait.Complete(); }
      };
      c.NavigationStarting += (s, e) => { if (!e.Uri.StartsWith("https://" + Host + "/")) { e.Cancel = true; Out(e.Uri); } };
      c.PermissionRequested += (s, e) => e.State = CoreWebView2PermissionState.Deny;
      c.ContainsFullScreenElementChanged += (s, e) => Full(c.ContainsFullScreenElement);
      c.DownloadStarting += (s, e) => e.Handled = true; // the backup goes to Downloads; the game says so itself
      c.ProcessFailed += (s, e) => { Program.Log("view stopped: " + e.ProcessFailedKind); if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited) c.Reload(); if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.GpuProcessExited && ++falls == 2) try { Program.Write("card.txt", "plain"); } catch { } };
      c.WebMessageReceived += Heard;
      c.NavigationCompleted += async (s, e) => { view.Visible = true; wait.Visible = false; if (first) { first = false; view.Focus(); if (wantFull) await Press("duoApp.full()"); often.Start(); Look(); } };
      await c.AddScriptToExecuteOnDocumentCreatedAsync(new StreamReader(Program.Inside("shell.js")).ReadToEnd());
      Show(Files.Folder, Files.Version);
    } catch (Exception e) { Program.Log(e); MessageBox.Show(this, "Duo Supremacy could not start.\n\n" + e.Message, "Duo Supremacy", MessageBoxButtons.OK, MessageBoxIcon.Error); done = true; Close(); }
  }
  Second second;
  public static void Tidy(CoreWebView2 c) {
    var t = c.Settings; t.AreDevToolsEnabled = Environment.GetEnvironmentVariable("DUO_HOME") != null; // only for test.js
    t.AreDefaultContextMenusEnabled = t.IsStatusBarEnabled = t.IsZoomControlEnabled = t.AreBrowserAcceleratorKeysEnabled = t.IsPinchZoomEnabled = t.IsSwipeNavigationEnabled = t.IsPasswordAutosaveEnabled = t.IsGeneralAutofillEnabled = false;
  }
  void Show(string folder, string v) { view.CoreWebView2.SetVirtualHostNameToFolderMapping(Host, folder, CoreWebView2HostResourceAccessKind.DenyCors); view.CoreWebView2.Navigate(Url + "?v=" + v); }
  public static void Out(string u) { if (Uri.TryCreate(u, UriKind.Absolute, out var x) && (x.Scheme == "https" || x.Scheme == "http" || x.Scheme == "mailto")) try { Process.Start(new ProcessStartInfo(x.AbsoluteUri) { UseShellExecute = true }); } catch { } }
  async void Ask(string js) { try { await view.CoreWebView2.ExecuteScriptAsync(js); } catch { } }
  // As if the player had clicked, because full screen needs that.
  async Task Press(string js) { try { await view.CoreWebView2.CallDevToolsProtocolMethodAsync("Runtime.evaluate", "{\"expression\":\"" + js + "\",\"userGesture\":true}"); } catch { } }

  void Full(bool on) {
    if (on == full) return; full = on; SuspendLayout();
    if (on) { before = WindowState; WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.None; WindowState = FormWindowState.Maximized; }
    else { WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.Sizable; WindowState = before; }
    ResumeLayout();
  }

  async void Look() { // At the start and every half hour. Without internet nothing happens.
    while (!closing) { try { if (await Task.Run(() => Files.Look())) Ask("duoApp.fresh()"); } catch (Exception e) { Program.Log("update: " + e.Message); } await Task.Delay(20000); if (!closing) await Task.Run(() => Files.Slim()); await Task.Delay(TimeSpan.FromMinutes(30)); }
  }

  void Heard(object s, CoreWebView2WebMessageReceivedEventArgs e) {
    if (!e.Source.StartsWith("https://" + Host + "/")) return; string m; try { m = e.TryGetWebMessageAsString(); } catch { return; }
    if (m == "quit") Close();
    else if (m == "update" && Files.Ready != null) { Files.Version = Files.Ready; Files.Ready = null; Show(Files.Folder, Files.Version); }
    else if (m == "empty") Back();
    else if (m.StartsWith("card:")) Program.Log("drawn by " + m.Substring(5) + (Card == "" ? " (plain)" : ""));
    else if (m.StartsWith("saves:")) { Keep(m.Substring(6)); if (closing) Finish(); }
  }
  // Two files written in turn, newest wins: if the PC stops in the middle of one, the other is still whole.
  string Slot(int i) => Path.Combine("saves", i == 0 ? "a.json" : "b.json");
  void Keep(string t) { if (t.Length < 3 || t == last) return; try { Program.Write(Slot(slot), t); slot ^= 1; last = t; } catch (Exception e) { Program.Log(e); } }
  void Back() {
    var f = new[] { 0, 1 }.Select(i => Path.Combine(Program.Home, Slot(i))).Where(File.Exists).OrderByDescending(File.GetLastWriteTimeUtc).Select(File.ReadAllText).FirstOrDefault(t => t.StartsWith("{") && t.EndsWith("}"));
    if (f != null) { Program.Log("campaigns put back from the copy"); Ask("duoApp.back('" + Convert.ToBase64String(Encoding.UTF8.GetBytes(f)) + "')"); }
  }

  void Going(object s, FormClosingEventArgs e) {
    if (done || view.CoreWebView2 == null) return;
    if (!closing) { var r = full ? RestoreBounds : WindowState == FormWindowState.Normal ? Bounds : RestoreBounds; try { Program.Write("window.txt", $"{r.X} {r.Y} {r.Width} {r.Height} {((full ? before : WindowState) == FormWindowState.Maximized ? 1 : 0)} {(full ? 1 : 0)}"); } catch { } }
    e.Cancel = true; if (closing) return; closing = true; Hide(); if (second != null) second.Close(); Ask("duoApp.leave()"); var t = new System.Windows.Forms.Timer { Interval = 2500 }; t.Tick += (x, y) => { t.Stop(); Finish(); }; t.Start(); // the game gets a moment to save
  }
  void Finish() { if (done) return; done = true; BeginInvoke((Action)Close); }
}

// The second window, for another monitor. The game opens it empty, writes into it and closes it.
class Second : Form {
  readonly WebView2 view = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(10, 20, 25) };
  [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int a, ref int v, int n);
  public Second() {
    Text = "Duo Supremacy: second window"; BackColor = Color.FromArgb(10, 20, 25); MinimumSize = new Size(480, 360); Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); AutoScaleMode = AutoScaleMode.None; StartPosition = FormStartPosition.Manual;
    // The first time on the other monitor if there is one, later where it was.
    var s = Screen.AllScreens.FirstOrDefault(x => !x.Primary); var a = (s ?? Screen.PrimaryScreen).WorkingArea; Bounds = s != null ? new Rectangle(a.X + a.Width / 10, a.Y + a.Height / 10, a.Width * 4 / 5, a.Height * 4 / 5) : new Rectangle(a.X + a.Width * 2 / 5, a.Y + a.Height / 3, a.Width * 11 / 20, a.Height * 3 / 5);
    try { var n = Program.Read("second.txt").Split(' ').Select(int.Parse).ToArray(); var b = new Rectangle(n[0], n[1], n[2], n[3]); if (Screen.AllScreens.Any(x => Rectangle.Intersect(x.WorkingArea, b).Width > 200 && Rectangle.Intersect(x.WorkingArea, b).Height > 120)) { Bounds = b; if (n[4] == 1) WindowState = FormWindowState.Maximized; } } catch { }
    Controls.Add(view); FormClosing += (x, e) => { var b = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds; try { Program.Write("second.txt", $"{b.X} {b.Y} {b.Width} {b.Height} {(WindowState == FormWindowState.Maximized ? 1 : 0)}"); } catch { } };
  }
  protected override void OnHandleCreated(EventArgs e) { base.OnHandleCreated(e); int on = 1; try { DwmSetWindowAttribute(Handle, 20, ref on, 4); } catch { } }
  public async Task<CoreWebView2> Ready(CoreWebView2Environment env) {
    await view.EnsureCoreWebView2Async(env); var c = view.CoreWebView2; Window.Tidy(c);
    c.NewWindowRequested += (s, e) => { e.Handled = true; Window.Out(e.Uri); };
    c.NavigationStarting += (s, e) => { if (e.Uri != "about:blank") { e.Cancel = true; Window.Out(e.Uri); } };
    c.PermissionRequested += (s, e) => e.State = CoreWebView2PermissionState.Deny;
    c.WindowCloseRequested += (s, e) => Close();
    return c;
  }
}
}
