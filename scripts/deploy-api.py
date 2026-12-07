"""Déploie l'API des confirmations (server/) sur l'espace web partagé IONOS.

Usage :
  py scripts/deploy-api.py check          lecture seule : état des dossiers
  py scripts/deploy-api.py init           une seule fois : crée mariage-cc-data (base + configuration)
                                          et un mot de passe admin, écrit dans .admin/ADMIN.txt (local, ignoré par git)
  py scripts/deploy-api.py deploy         envoie server/api.php et server/.htaccess dans mariage-cc
  py scripts/deploy-api.py password       nouveau mot de passe admin (les sessions ouvertes expirent)
  py scripts/deploy-api.py backup         télécharge la base dans .admin/backups/

Le sous-domaine (mariage.trendandly.com) se relie au dossier mariage-cc dans le panneau IONOS.
Serveur partagé : le script ne touche QUE mariage-cc, mariage-cc-new, mariage-cc-old et
mariage-cc-data dans $HOME. Les réponses (mariage-cc-data) ne sont jamais écrasées par un déploiement.
Identifiants SSH lus dans NewTrend&Ly/creds_ssh.txt, jamais affichés.
"""
import datetime
import os
import re
import secrets
import string
import subprocess
import sys

import paramiko

PROJECT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CREDS = os.path.join(PROJECT, '..', 'NewTrend&Ly', 'creds_ssh.txt')
SERVER = os.path.join(PROJECT, 'server')
LOCAL = os.path.join(PROJECT, '.admin')
TARGET = 'mariage-cc'
DATA = 'mariage-cc-data'


def read_creds(path):
    lines = open(path, encoding='utf-8', errors='replace').read().splitlines()
    host = next(lines[i + 1].strip() for i, l in enumerate(lines) if re.search('host', l, re.I))
    user = next(l for l in lines if re.search(r"nom d.utilisateur", l, re.I)).split()[-1].strip()
    pwd = re.sub(r'^mdp\s*:\s*', '', next(l for l in lines if re.match(r'^mdp\s*:', l, re.I)), flags=re.I).strip()
    return host, user, pwd


def connect():
    host, user, pwd = read_creds(CREDS)
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(host, port=22, username=user, password=pwd, timeout=20, allow_agent=False, look_for_keys=False)
    return ssh


def run(ssh, cmd):
    _, out, err = ssh.exec_command(cmd)
    code = out.channel.recv_exit_status()
    o, e = out.read().decode(), err.read().decode()
    if code != 0:
        raise RuntimeError(e or o or f'exit {code}')
    return o


def php_hash(password):
    """Empreinte bcrypt calculée en local (le mot de passe ne passe jamais sur le serveur)."""
    code = 'echo password_hash(trim(stream_get_contents(STDIN)), PASSWORD_DEFAULT);'
    return subprocess.run(['php', '-r', code], input=password, capture_output=True, text=True, check=True).stdout.strip()


def write_config(sftp, password):
    config = "<?php\nreturn [\n    'password_hash' => %r,\n    'secret' => %r,\n];\n" % (php_hash(password), secrets.token_hex(32))
    with sftp.open(f'{DATA}/config.php', 'w') as f:
        f.write(config.replace('"', "'"))
    sftp.chmod(f'{DATA}/config.php', 0o600)
    os.makedirs(LOCAL, exist_ok=True)
    with open(os.path.join(LOCAL, 'ADMIN.txt'), 'w', encoding='utf-8') as f:
        f.write(f'Espace des mariés : https://28zaaky.github.io/invitation-chahinez-chadi/#admin\nMot de passe : {password}\n')
    print('Mot de passe admin écrit dans .admin/ADMIN.txt')


def new_password():
    alphabet = string.ascii_letters + string.digits
    return '-'.join(''.join(secrets.choice(alphabet) for _ in range(5)) for _ in range(4))


def check():
    ssh = connect()
    try:
        print(run(ssh, f'cd "$HOME" && for d in {TARGET} {TARGET}-new {TARGET}-old {DATA}; do '
                       f'if [ -e "$d" ]; then echo "$d: $(ls -A "$d" | tr "\\n" " ")"; else echo "$d: absent"; fi; done').strip())
    finally:
        ssh.close()


def init():
    ssh = connect()
    try:
        if run(ssh, f'cd "$HOME" && [ -e {DATA} ] && echo oui || echo non').strip() == 'oui':
            raise RuntimeError(f'{DATA} existe déjà : rien n\'est modifié (utiliser « password » pour changer le mot de passe)')
        run(ssh, f'cd "$HOME" && mkdir -m 700 {DATA} && printf "Require all denied\\n" > {DATA}/.htaccess && chmod 604 {DATA}/.htaccess')
        sftp = ssh.open_sftp()
        write_config(sftp, new_password())
        sftp.close()
        print(f'{DATA} créé')
    finally:
        ssh.close()


def password():
    ssh = connect()
    try:
        sftp = ssh.open_sftp()
        sftp.stat(f'{DATA}/config.php')
        write_config(sftp, new_password())
        sftp.close()
    finally:
        ssh.close()


def deploy():
    for name in ('api.php', '.htaccess'):
        if not os.path.isfile(os.path.join(SERVER, name)):
            raise RuntimeError(f'server/{name} introuvable')
    ssh = connect()
    try:
        run(ssh, f'cd "$HOME" && test -f {DATA}/config.php || {{ echo "lancer init avant" >&2; exit 1; }}')
        run(ssh, f'cd "$HOME" && rm -rf -- {TARGET}-new && mkdir -m 705 {TARGET}-new')
        sftp = ssh.open_sftp()
        for name in ('api.php', '.htaccess'):
            sftp.put(os.path.join(SERVER, name), f'{TARGET}-new/{name}')
            sftp.chmod(f'{TARGET}-new/{name}', 0o604)
        sftp.close()
        run(ssh, f'cd "$HOME" && rm -rf -- {TARGET}-old && {{ [ -d {TARGET} ] && mv -- {TARGET} {TARGET}-old || true; }} '
                 f'&& mv -- {TARGET}-new {TARGET} && rm -rf -- {TARGET}-old')
        print(f'{TARGET} en ligne : ' + run(ssh, f'ls -A "$HOME/{TARGET}" | tr "\\n" " "').strip())
    finally:
        ssh.close()


def backup():
    ssh = connect()
    try:
        sftp = ssh.open_sftp()
        dest = os.path.join(LOCAL, 'backups')
        os.makedirs(dest, exist_ok=True)
        path = os.path.join(dest, f'rsvp-{datetime.datetime.now():%Y%m%d-%H%M}.sqlite')
        sftp.get(f'{DATA}/rsvp.sqlite', path)
        sftp.close()
        print('Sauvegarde :', os.path.relpath(path, PROJECT))
    finally:
        ssh.close()


if __name__ == '__main__':
    actions = {'check': check, 'init': init, 'deploy': deploy, 'password': password, 'backup': backup}
    action = sys.argv[1] if len(sys.argv) > 1 else ''
    if action not in actions:
        print(__doc__)
        sys.exit(1)
    try:
        actions[action]()
    except Exception as e:  # jamais les identifiants, seulement le type et le message
        print('ÉCHEC :', type(e).__name__, str(e)[:200])
        sys.exit(1)
