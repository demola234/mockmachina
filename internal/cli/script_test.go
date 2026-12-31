package cli_test

import (
	"context"
	"os"
	"path/filepath"
	"testing"

	"github.com/rogpeppe/go-internal/testscript"

	"github.com/demola234/mockmachina/internal/cli"
)

func TestMain(m *testing.M) {
	testscript.Main(m, map[string]func(){
		"mockmachina": func() {
			os.Exit(cli.Run(context.Background(), cli.Env{
				Args:   os.Args[1:],
				Stdout: os.Stdout,
				Stderr: os.Stderr,
				Info:   testInfo,
			}))
		},
	})
}

func TestScripts(t *testing.T) {
	t.Parallel()
	action, err := filepath.Abs(filepath.Join("..", "..", "action", "run.sh"))
	if err != nil {
		t.Fatal(err)
	}
	testscript.Run(t, testscript.Params{
		Dir: filepath.Join("..", "..", "testdata", "script"),
		Setup: func(env *testscript.Env) error {
			env.Setenv("ACTION_SH", action)
			return ownCoverDir(env)
		},
	})
}

// ownCoverDir gives each script's commands a coverage folder of their own
// when the tests run with -cover. Sharing the test's folder, two commands
// finishing at once can both write the same metadata file, and on Windows
// the loser fails with "Access is denied" on stderr.
func ownCoverDir(env *testscript.Env) error {
	if os.Getenv("GOCOVERDIR") == "" {
		return nil
	}
	dir, err := os.MkdirTemp("", "mockmachina-cover-")
	if err != nil {
		return err
	}
	env.Defer(func() { _ = os.RemoveAll(dir) })
	env.Setenv("GOCOVERDIR", dir)
	return nil
}
