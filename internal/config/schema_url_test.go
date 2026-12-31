package config_test

import (
	"strings"
	"testing"
	"testing/fstest"

	"github.com/demola234/mockmachina/internal/config"
)

func TestSchemaWarnings_OldURL(t *testing.T) {
	t.Parallel()

	fsys := fstest.MapFS{
		"routes/users.yaml":  {Data: []byte("# yaml-language-server: $schema=https://raw.githubusercontent.com/demola234/tiny-tools/main/mock_machina/schema/route.schema.json\nGET /users:\n")},
		"routes/orders.yaml": {Data: []byte("# yaml-language-server: $schema=https://raw.githubusercontent.com/demola234/mockmachina/main/schema/route.schema.json\n")},
		"data/notes.txt":     {Data: []byte("https://raw.githubusercontent.com/demola234/tiny-tools/main/mock_machina/schema/x")},
		"scenarios/demo.yml": {Data: []byte("title: demo\n# $schema=https://raw.githubusercontent.com/demola234/tiny-tools/main/mock_machina/schema/scenario.schema.json\n")},
	}
	got := config.SchemaWarningsFS(fsys)
	if len(got) != 2 {
		t.Fatalf("got %d warnings, want 2: %v", len(got), got)
	}
	for _, w := range got {
		if w.Severity != config.Warning {
			t.Errorf("%s: severity %v, want a warning", w.File, w.Severity)
		}
	}
	got = got.Sorted()
	if got[0].File != "routes/users.yaml" || got[0].Line != 1 ||
		!strings.HasSuffix(got[0].Msg, "change it to https://raw.githubusercontent.com/demola234/mockmachina/main/schema/route.schema.json") {
		t.Errorf("routes warning = %+v", got[0])
	}
	if got[1].File != "scenarios/demo.yml" || got[1].Line != 2 {
		t.Errorf("scenario warning = %+v", got[1])
	}
}
