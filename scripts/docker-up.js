#!/usr/bin/env node
// Lance `docker compose up` en détectant automatiquement l'IPv4 du PC sur le
// réseau local, pour que le téléphone puisse joindre Metro.
//   npm run docker:up              -> détection automatique
//   HOST_IP=1.2.3.4 npm run docker:up  -> force une IP
// Les arguments supplémentaires sont transmis : npm run docker:up -- --build
const { spawn } = require("node:child_process");
const os = require("node:os");

// Cartes virtuelles (WSL, Hyper-V, Docker, VPN...) : injoignables depuis le téléphone
const VIRTUAL = /vEthernet|WSL|Hyper-V|VirtualBox|VMware|docker|veth|br-|Loopback|Tailscale|ZeroTier|utun|tun|tap/i;
// Cartes physiques à privilégier (Wi-Fi d'abord)
const PREFERRED = [/wi-?fi|wlan|wireless|^en0$/i, /ethernet|^eth|^en\d/i];

const isPrivate = (ip) =>
  /^192\.168\./.test(ip) ||
  /^10\./.test(ip) ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(ip);

const detectHostIp = () => {
  const candidates = Object.entries(os.networkInterfaces())
    .filter(([name]) => !VIRTUAL.test(name))
    .flatMap(([name, addresses]) =>
      (addresses ?? [])
        .filter((a) => (a.family === "IPv4" || a.family === 4) && !a.internal)
        .filter((a) => isPrivate(a.address))
        .map((a) => ({ name, ip: a.address })),
    );

  const rank = ({ name }) => {
    const index = PREFERRED.findIndex((pattern) => pattern.test(name));
    return index === -1 ? PREFERRED.length : index;
  };
  candidates.sort((a, b) => rank(a) - rank(b));
  return candidates[0];
};

const forced = process.env.HOST_IP;
const detected = forced ? { name: "HOST_IP", ip: forced } : detectHostIp();

if (!detected) {
  console.error(
    "Impossible de trouver l'IP du PC sur le réseau local.\n" +
      "Vérifie le Wi-Fi, ou force-la : HOST_IP=192.168.x.x npm run docker:up",
  );
  process.exit(1);
}

console.log(`IP utilisée pour Metro : ${detected.ip} (${detected.name})`);

const child = spawn("docker", ["compose", "up", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: { ...process.env, HOST_IP: detected.ip },
  shell: process.platform === "win32",
});
child.on("exit", (code) => process.exit(code ?? 0));
