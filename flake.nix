{
  description = "Svelte-powered site";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils, ... }:
    flake-utils.lib.eachDefaultSystem
      (system:
        let
          pkgs = import nixpkgs { inherit system; };
          cofob-dev = pkgs.callPackage ./package.nix { };
          nginxConf = pkgs.writeText "cofob-dev-nginx.conf" ''
            daemon off;
            user nobody nobody;
            error_log /dev/stderr;
            pid /tmp/nginx.pid;
            events {}
            http {
              access_log /dev/stdout;
              include ${pkgs.nginx}/conf/mime.types;
              include ${cofob-dev}/_nginx-redirects.conf;
              include ${./deploy/cofob-dev-cache.conf};
              server {
                listen 3000;
                root ${cofob-dev};
                include ${./deploy/cofob-dev-site.conf};
              }
            }
          '';
        in
        {
          devShells.default = pkgs.mkShell {
            packages = [ pkgs.nodejs_24 ];
          };

          packages.default = cofob-dev;
          packages.dockerImage = pkgs.dockerTools.buildLayeredImage {
            name = "cofob-dev";
            tag = "latest";
            contents = [ pkgs.dockerTools.fakeNss ];
            extraCommands = "mkdir -p tmp";
            config = {
              Cmd = [ "${pkgs.nginx}/bin/nginx" "-p" "/tmp" "-e" "stderr" "-c" nginxConf ];
              ExposedPorts = { "3000/tcp" = { }; };
            };
          };
        }
      );
}
