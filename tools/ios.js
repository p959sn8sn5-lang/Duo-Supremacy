// Sets up the Xcode project: name, icon, launch screen, iPhone only, privacy file. Safe to run again. node tools/ios.js
const fs = require('fs'), p = require('path'), root = p.join(__dirname, '..'), app = p.join(root, 'ios/App/App'), cfg = require('../capacitor.config.json'), pkg = require('../package.json');
const edit = (f, fn) => { const s = fs.readFileSync(f, 'utf8'), n = fn(s); if (n != s) fs.writeFileSync(f, n); };
const need = (ok, m) => { if (!ok) { console.error('STOPPED: ' + m); process.exit(1); } };

// Info.plist
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const KEYS = { CFBundleDisplayName: `<string>${esc(cfg.appName)}</string>`, ITSAppUsesNonExemptEncryption: '<false/>', LSApplicationCategoryType: '<string>public.app-category.strategy-games</string>', LSSupportsGameMode: '<true/>', NSPhotoLibraryAddUsageDescription: '<string>Saves the posters and moving maps you choose to keep.</string>', UIStatusBarStyle: '<string>UIStatusBarStyleLightContent</string>', UIUserInterfaceStyle: '<string>Dark</string>', UIRequiredDeviceCapabilities: '<array>\n\t\t<string>arm64</string>\n\t</array>' };
edit(p.join(app, 'Info.plist'), s => { for (const [k, v] of Object.entries(KEYS)) { const r = new RegExp(`<key>${k}</key>\\s*(<(string|array)>[\\s\\S]*?</\\2>|<(true|false)/>)`); s = r.test(s) ? s.replace(r, () => `<key>${k}</key>\n\t${v}`) : s.replace(/<\/dict>\s*<\/plist>\s*$/, () => `\t<key>${k}</key>\n\t${v}\n</dict>\n</plist>\n`); } return s; });

// Project file: ids, version, iPhone only, privacy file
fs.writeFileSync(p.join(app, 'PrivacyInfo.xcprivacy'), `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>NSPrivacyTracking</key>
	<false/>
	<key>NSPrivacyTrackingDomains</key>
	<array/>
	<key>NSPrivacyCollectedDataTypes</key>
	<array/>
	<key>NSPrivacyAccessedAPITypes</key>
	<array>
		<dict>
			<key>NSPrivacyAccessedAPIType</key>
			<string>NSPrivacyAccessedAPICategoryFileTimestamp</string>
			<key>NSPrivacyAccessedAPITypeReasons</key>
			<array><string>C617.1</string></array>
		</dict>
		<dict>
			<key>NSPrivacyAccessedAPIType</key>
			<string>NSPrivacyAccessedAPICategoryUserDefaults</string>
			<key>NSPrivacyAccessedAPITypeReasons</key>
			<array><string>CA92.1</string></array>
		</dict>
	</array>
</dict>
</plist>
`);
edit(p.join(root, 'ios/App/App.xcodeproj/project.pbxproj'), s => {
  s = s.replace(/PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g, `PRODUCT_BUNDLE_IDENTIFIER = ${cfg.appId};`).replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${pkg.version};`).replace(/TARGETED_DEVICE_FAMILY = [^;]+;/g, 'TARGETED_DEVICE_FAMILY = 1;');
  if (!s.includes('PrivacyInfo.xcprivacy')) { const A = 'D1936000000000000000000A', B = 'D1936000000000000000000B', n = s.length;
    s = s.replace('/* Begin PBXBuildFile section */', m => m + `\n\t\t${A} /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = ${B} /* PrivacyInfo.xcprivacy */; };`)
      .replace('/* Begin PBXFileReference section */', m => m + `\n\t\t${B} /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };`)
      .replace(/(\t\t\t\t)(\w+ \/\* Assets\.xcassets \*\/,)/, `$1$2\n$1${B} /* PrivacyInfo.xcprivacy */,`).replace(/(\t\t\t\t)(\w+ \/\* Assets\.xcassets in Resources \*\/,)/, `$1$2\n$1${A} /* PrivacyInfo.xcprivacy in Resources */,`);
    need((s.match(/D1936000000000000000000[AB]/g) || []).length == 5, 'the privacy file did not fit into the project.'); }
  return s; });

// Icon and launch screen
const ic = p.join(app, 'Assets.xcassets/AppIcon.appiconset'), sp = p.join(app, 'Assets.xcassets/Splash.imageset');
for (const d of [ic, sp]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const info = { author: "xcode", version: 1 };
fs.copyFileSync(p.join(root, 'art/icon-1024.png'), p.join(ic, 'icon.png')); fs.writeFileSync(p.join(ic, 'Contents.json'), JSON.stringify({ images: [{ filename: 'icon.png', idiom: 'universal', platform: 'ios', size: '1024x1024' }], info }, null, 2));
fs.copyFileSync(p.join(root, 'art/launch.png'), p.join(sp, 'launch.png')); fs.writeFileSync(p.join(sp, 'Contents.json'), JSON.stringify({ images: [{ idiom: 'universal', scale: '1x' }, { idiom: 'universal', scale: '2x' }, { filename: 'launch.png', idiom: 'universal', scale: '3x' }], info }, null, 2));
const col = '<color key="backgroundColor" red="0.0392156862745098" green="0.0784313725490196" blue="0.0980392156862745" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>';
fs.writeFileSync(p.join(app, 'Base.lproj/LaunchScreen.storyboard'), `<?xml version="1.0" encoding="UTF-8"?>
<document type="com.apple.InterfaceBuilder3.CocoaTouch.Storyboard.XIB" version="3.0" toolsVersion="17132" targetRuntime="iOS.CocoaTouch" propertyAccessControl="none" useAutolayout="YES" launchScreen="YES" useTraitCollections="YES" useSafeAreas="YES" colorMatched="YES" initialViewController="01J-lp-oVM">
    <device id="retina4_7" orientation="portrait" appearance="light"/>
    <dependencies>
        <deployment identifier="iOS"/>
        <plugIn identifier="com.apple.InterfaceBuilder.IBCocoaTouchPlugin" version="17105"/>
        <capability name="documents saved in the Xcode 8 format" minToolsVersion="8.0"/>
    </dependencies>
    <scenes>
        <scene sceneID="EHf-IW-A2E">
            <objects>
                <viewController id="01J-lp-oVM" sceneMemberID="viewController">
                    <view key="view" contentMode="scaleToFill" id="snD-IY-ifK">
                        <rect key="frame" x="0.0" y="0.0" width="375" height="667"/>
                        <autoresizingMask key="autoresizingMask" widthSizable="YES" heightSizable="YES"/>
                        <subviews>
                            <imageView userInteractionEnabled="NO" contentMode="scaleAspectFit" image="Splash" translatesAutoresizingMaskIntoConstraints="NO" id="Lau-nc-Img">
                                <rect key="frame" x="77.5" y="223.5" width="220" height="220"/>
                                <constraints>
                                    <constraint firstAttribute="width" constant="220" id="Lau-nc-Wid"/>
                                    <constraint firstAttribute="height" constant="220" id="Lau-nc-Hei"/>
                                </constraints>
                            </imageView>
                        </subviews>
                        ${col}
                        <constraints>
                            <constraint firstItem="Lau-nc-Img" firstAttribute="centerX" secondItem="snD-IY-ifK" secondAttribute="centerX" id="Lau-nc-CeX"/>
                            <constraint firstItem="Lau-nc-Img" firstAttribute="centerY" secondItem="snD-IY-ifK" secondAttribute="centerY" id="Lau-nc-CeY"/>
                        </constraints>
                    </view>
                </viewController>
                <placeholder placeholderIdentifier="IBFirstResponder" id="iYj-Kq-Ea1" userLabel="First Responder" sceneMemberID="firstResponder"/>
            </objects>
            <point key="canvasLocation" x="53" y="375"/>
        </scene>
    </scenes>
    <resources>
        <image name="Splash" width="220" height="220"/>
    </resources>
</document>
`);
console.log(`Xcode project ready: ${cfg.appName}, ${cfg.appId}, version ${pkg.version}`);
