{ buildNpmPackage, importNpmLock, nodejs_24 }:

buildNpmPackage {
  pname = "cofob-dev";
  version = (builtins.fromJSON (builtins.readFile ./package.json)).version;

  src = ./.;

  nodejs = nodejs_24;
  npmDeps = importNpmLock { npmRoot = ./.; };
  npmConfigHook = importNpmLock.npmConfigHook;

  installPhase = ''
    runHook preInstall
    cp -r build "$out"
    runHook postInstall
  '';
}
