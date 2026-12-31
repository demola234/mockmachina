package config

import (
	"bytes"
	"io/fs"
	"os"
	"path"
	"strings"
)

// oldSchemaBase is where the schemas lived before MockMachina had its own
// repository. That copy is gone, so editors pointed there can't validate.
const oldSchemaBase = "https://raw.githubusercontent.com/demola234/tiny-tools/main/mock_machina/schema/"

// SchemaWarnings finds files whose $schema line still points at the old
// copy of the schemas, and says what to change it to. The loader skips
// comments, so this reads the files themselves.
func SchemaWarnings(dir string) Problems { return SchemaWarningsFS(os.DirFS(dir)) }

func SchemaWarningsFS(fsys fs.FS) Problems {
	var warnings Problems
	_ = fs.WalkDir(fsys, ".", func(name string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return nil //nolint:nilerr // a folder we can't read is the loader's to report
		}
		if ext := path.Ext(name); ext != ".yaml" && ext != ".yml" {
			return nil
		}
		data, err := fs.ReadFile(fsys, name)
		if err != nil || !bytes.Contains(data, []byte(oldSchemaBase)) {
			return nil //nolint:nilerr // the loader reports unreadable files
		}
		for i, line := range strings.Split(string(data), "\n") {
			_, rest, ok := strings.Cut(line, oldSchemaBase)
			if !ok {
				continue
			}
			warnings = append(warnings, Problem{
				File: name, Line: i + 1, Severity: Warning,
				Msg: "$schema points at demola234/tiny-tools, which no longer has the schemas; change it to " + schemaBase + strings.TrimSpace(rest),
			})
		}
		return nil
	})
	return warnings
}
