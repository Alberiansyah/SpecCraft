import { NextResponse } from "next/server";
import { execFile } from "node:child_process";

/**
 * Buka dialog native OS Folder Picker di mesin lokal (Windows PowerShell STA).
 * Mengembalikan path absolut folder root repo sehingga user tidak perlu mengetik path manual.
 */
export async function POST() {
  if (process.platform !== "win32") {
    return NextResponse.json(
      { error: "Pilih folder native hanya tersedia saat berjalan di desktop Windows lokal. Silakan tempel path folder secara manual." },
      { status: 501 }
    );
  }

  const psScript = `
Add-Type -AssemblyName System.Windows.Forms
$owner = New-Object System.Windows.Forms.Form
$owner.TopMost = $true
$owner.ShowInTaskbar = $false
$owner.WindowState = 'Minimized'
$dialog = New-Object System.Windows.Forms.FolderBrowserDialog
$dialog.Description = 'Pilih folder root repository aplikasi'
$dialog.ShowNewFolderButton = $false
if (Test-Path 'C:\\laragon\\www') {
  $dialog.SelectedPath = 'C:\\laragon\\www'
}
$res = $dialog.ShowDialog($owner)
$owner.Dispose()
if ($res -eq [System.Windows.Forms.DialogResult]::OK) {
  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
  Write-Output $dialog.SelectedPath
}
`;

  const result = await new Promise<{ ok: boolean; path: string; err: string }>((resolve) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-STA", "-Command", psScript],
      { timeout: 120000, windowsHide: true },
      (error, stdout, stderr) => {
        if (error) {
          resolve({ ok: false, path: "", err: String(stderr || error.message).slice(0, 200) });
          return;
        }
        resolve({ ok: true, path: String(stdout ?? "").trim(), err: "" });
      }
    );
  });

  if (!result.ok) {
    return NextResponse.json({ error: `Gagal membuka dialog folder: ${result.err}` }, { status: 500 });
  }
  if (!result.path) {
    return NextResponse.json({ cancelled: true, repo_path: "" });
  }
  return NextResponse.json({ cancelled: false, repo_path: result.path });
}
