import AVFoundation
import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        GameViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Game sound follows the silent switch and plays along with the player's own music.
/// The game is told when other music plays, so that its own music makes room.
class GameViewController: CAPBridgeViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(otherMusicChanged), name: AVAudioSession.silenceSecondaryAudioHintNotification, object: nil)
        center.addObserver(self, selector: #selector(otherMusicChanged), name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    @objc private func otherMusicChanged() {
        DispatchQueue.main.async { [weak self] in
            let other = AVAudioSession.sharedInstance().secondaryAudioShouldBeSilencedHint
            self?.webView?.evaluateJavaScript("typeof SN != 'undefined' && SN.other && SN.other(\(other)); true", completionHandler: nil)
        }
    }
}
