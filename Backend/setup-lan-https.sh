#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  printf 'Usage: %s <private-LAN-IPv4-address>\n' "$0" >&2
  exit 2
fi

lan_address=$1
python3 -c '
import ipaddress, sys
address = ipaddress.ip_address(sys.argv[1])
if address.version != 4 or not address.is_private:
    raise SystemExit("Use a private IPv4 address.")
' "$lan_address"

if ! ip -o -4 address show | awk -v address="$lan_address" '
  $4 ~ ("^" address "/") { found = 1 }
  END { exit !found }
'; then
  printf 'The address %s is not assigned to a local network interface.\n' "$lan_address" >&2
  exit 1
fi

cert_dir="$HOME/.config/finora/lan-certs"
env_file="$HOME/.config/finora/lan.env"
mkdir -p "$cert_dir"
chmod 700 "$HOME/.config/finora" "$cert_dir"

if [[ -e "$env_file" ]]; then
  printf 'Refusing to overwrite existing configuration: %s\n' "$env_file" >&2
  exit 1
fi

if [[ -e "$cert_dir/finora-root-ca.key" || -e "$cert_dir/finora-root-ca.crt" ]]; then
  if [[ ! -s "$cert_dir/finora-root-ca.key" || ! -s "$cert_dir/finora-root-ca.crt" ]]; then
    printf 'An incomplete LAN root CA already exists in %s\n' "$cert_dir" >&2
    exit 1
  fi
else
  openssl genrsa -out "$cert_dir/finora-root-ca.key" 4096
  openssl req -x509 -new -sha256 -days 3650 \
    -key "$cert_dir/finora-root-ca.key" \
    -out "$cert_dir/finora-root-ca.crt" \
    -subj "/CN=Finora Private LAN Root CA" \
    -addext "basicConstraints=critical,CA:TRUE,pathlen:0" \
    -addext "keyUsage=critical,keyCertSign,cRLSign" \
    -addext "subjectKeyIdentifier=hash"
fi

chmod 400 "$cert_dir/finora-root-ca.key"
chmod 644 "$cert_dir/finora-root-ca.crt"
openssl genrsa -out "$cert_dir/finora-server.key" 2048
openssl req -new -sha256 \
  -key "$cert_dir/finora-server.key" \
  -out "$cert_dir/finora-server.csr" \
  -subj "/CN=$lan_address"

cat > "$cert_dir/finora-server.ext" <<EOF
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=IP:$lan_address
subjectKeyIdentifier=hash
authorityKeyIdentifier=keyid,issuer
EOF

openssl x509 -req -sha256 -days 397 \
  -in "$cert_dir/finora-server.csr" \
  -CA "$cert_dir/finora-root-ca.crt" \
  -CAkey "$cert_dir/finora-root-ca.key" \
  -CAcreateserial \
  -out "$cert_dir/finora-server.crt" \
  -extfile "$cert_dir/finora-server.ext"

rm -f -- "$cert_dir/finora-server.csr" "$cert_dir/finora-server.ext"
chmod 400 "$cert_dir/finora-server.key"
chmod 644 "$cert_dir/finora-server.crt"

cat > "$env_file" <<EOF
Finora__LanAddress=$lan_address
Finora__LanCertificatePath=$cert_dir/finora-server.crt
Finora__LanKeyPath=$cert_dir/finora-server.key
EOF
chmod 600 "$env_file"

printf 'LAN certificate configuration created for %s.\n' "$lan_address"
printf 'Private server settings: %s\n' "$env_file"
printf 'Public certificate to trust on client devices: %s/finora-root-ca.crt\n' "$cert_dir"
