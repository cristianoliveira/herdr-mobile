# Main-branch standalone Android APK

`.github/workflows/main-android-apk.yml` builds an ARM64 release APK for every
push to `main`, and can build the selected revision from **Actions → Main
Android APK → Run workflow**. It embeds the JavaScript bundle, signs and verifies
the APK, checks its package name and embedded bundle, then uploads the APK,
checksum, and source revision as a 30-day workflow artifact.

Typecheck and tests run separately in **CI** and do not block the APK build.
The APK workflow does not publish a GitHub release, change OTA configuration,
install anything, or push code.

This is a separate install lineage: package ID
`dev.juanibiapina.herdrmobile.standalone` and URL scheme
`herdrmobile-standalone`. It does not overwrite or upgrade the existing
development/preview app. The standalone build disables Expo Updates and embeds
its JavaScript, so it requires neither Expo login, OTA, nor Metro. Normal
builds retain the existing package, scheme, and OTA configuration. See
[releasing.md](releasing.md) for the existing preview APK and OTA paths.

## One-time signing setup

The workflow intentionally fails before building unless the dedicated
standalone signing credentials exist. Create a fresh key for this package; do
not reuse a public/debug key or assume the preview/EAS key is available. Keep
the keystore and passwords backed up securely. Never commit them.

```sh
mkdir -p "$HOME/.config/herdr-standalone"
chmod 700 "$HOME/.config/herdr-standalone"
keytool -genkeypair -storetype PKCS12 \
  -keystore "$HOME/.config/herdr-standalone/release.p12" \
  -alias herdr-standalone -keyalg RSA -keysize 3072 -validity 10000
chmod 600 "$HOME/.config/herdr-standalone/release.p12"
```

Use the same password for the PKCS12 store and key. Set these repository
Actions secrets in **Settings → Secrets and variables → Actions** (or use
`gh secret set`):

- `ANDROID_KEYSTORE_BASE64`: `base64 < "$HOME/.config/herdr-standalone/release.p12"`
- `ANDROID_KEYSTORE_PASSWORD`: PKCS12 password
- `ANDROID_KEY_ALIAS`: `herdr-standalone`
- `ANDROID_KEY_PASSWORD`: same PKCS12 password
- `ANDROID_SIGNING_CERT_SHA256`: SHA-256 of the certificate's DER bytes:
  `keytool -exportcert -keystore "$HOME/.config/herdr-standalone/release.p12" -alias herdr-standalone | sha256sum`

The workflow checks the signed APK's certificate digest against the pinned
secret. A different key or certificate fails the job instead of producing an
APK that silently breaks the install lineage. Key rotation requires a new
package ID or a planned Android signing-key migration; never uninstall an
existing app to bypass an update/signature error.

## Download and install

Open the successful workflow run for the exact commit under **Actions → Main
Android APK** and download `herdr-main-standalone-<full-commit-sha>`. Check
`SHA256SUMS` before installing. `BUILD-INFO.txt` records the source revision,
version code, and package ID. Artifacts expire after 30 days; rerun the workflow
for a current main commit if needed.

On a **non-development Samsung phone**, download the APK, allow installation
from that browser if Android asks, and install it. For USB installation on that
phone, select its serial explicitly (get it from `adb devices`) so a connected
development phone cannot receive the APK:

```sh
sha256sum --check SHA256SUMS
adb -s <samsung-serial> install -r herdr-main-standalone-arm64.apk
```

Android rejects an update with a mismatched signing certificate; stop there.
Do not uninstall an existing app to force installation. Never install this
standalone APK on the development phone, which must keep using its development
client and Metro. This workflow performs no device install itself.
