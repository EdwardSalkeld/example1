{
  description = "A small site for photographs, paintings and writing";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";

  outputs =
    { nixpkgs, ... }:
    let
      forAllSystems =
        make:
        nixpkgs.lib.genAttrs [ "x86_64-linux" "aarch64-linux" ] (
          system: make nixpkgs.legacyPackages.${system}
        );
    in
    {
      packages = forAllSystems (pkgs: {
        default = pkgs.buildNpmPackage {
          pname = "example-site";
          version = "0.1.0";
          src = pkgs.lib.fileset.toSource {
            root = ./.;
            fileset = pkgs.lib.fileset.unions [
              ./astro.config.mjs
              ./emdash-env.d.ts
              ./package-lock.json
              ./package.json
              ./scripts
              ./seed
              ./src
              ./tsconfig.json
            ];
          };
          npmDepsHash = "sha256-E14ZjlCt1MLYqroPWx5apM0Zu0FraAhAEmC6ieD3S1Y=";
          nodejs = pkgs.nodejs_24;
          nativeBuildInputs = [ pkgs.makeWrapper ];
          env = {
            ASTRO_TELEMETRY_DISABLED = "1";
            MEDIA_STORAGE = "s3";
          };
          installPhase = ''
            runHook preInstall
            node scripts/copy-server.mjs "$out/lib/example-site"
            makeWrapper ${pkgs.lib.getExe pkgs.nodejs_24} "$out/bin/example-site" \
              --add-flags "$out/lib/example-site/dist/server/entry.mjs"
            runHook postInstall
          '';
          meta.mainProgram = "example-site";
        };
      });

      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell { packages = [ pkgs.nodejs_24 ]; };
      });

      formatter = forAllSystems (pkgs: pkgs.nixfmt-tree);
    };
}
