package docs

import (
	"bytes"
	"embed"
	"html/template"
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
)

//go:embed swaggerui/swagger-ui-bundle.js swaggerui/swagger-ui.css swaggerui/LICENSE swaggerui/NOTICE
var assets embed.FS

var page = template.Must(template.New("index").Parse(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{.}}</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Cstyle%3Erect%7Bfill:%231d1c1a%7Dpath%7Bstroke:%23fbfaf8%7D%40media (prefers-color-scheme:dark)%7Brect%7Bfill:%23eceae5%7Dpath%7Bstroke:%231a1a19%7D%7D%3C/style%3E%3Crect width=%2232%22 height=%2232%22 rx=%228%22/%3E%3Cpath d=%22M2 12V4l3 4 3-4 3 4 3-4v8%22 transform=%22translate(4.8 4.8) scale(1.4)%22 fill=%22none%22 stroke-width=%221.8%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E">
<link rel="stylesheet" href="swagger-ui.css">
</head>
<body>
<div id="ui"></div>
<script src="swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({ url: "openapi.yaml", dom_id: "#ui", deepLinking: true });</script>
</body>
</html>
`))

var types = map[string]string{
	"/swagger-ui-bundle.js": "text/javascript; charset=utf-8",
	"/swagger-ui.css":       "text/css; charset=utf-8",
}

func index(title string) []byte {
	var b bytes.Buffer
	_ = page.Execute(&b, title)
	return b.Bytes()
}

func Handler(title string, spec func() ([]byte, error)) http.Handler {
	html := index(title)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/", "/index.html":
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			_, _ = w.Write(html)
		case "/openapi.yaml":
			data, err := spec()
			if err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
				return
			}
			w.Header().Set("Content-Type", "application/yaml")
			_, _ = w.Write(data)
		default:
			ctype, ok := types[r.URL.Path]
			if !ok {
				http.NotFound(w, r)
				return
			}
			data, _ := assets.ReadFile("swaggerui" + r.URL.Path)
			w.Header().Set("Content-Type", ctype)
			_, _ = w.Write(data) //nolint:gosec // one of two bundled files, picked from a fixed list
		}
	})
}

func Write(dir, title string, spec []byte) ([]string, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	files := map[string][]byte{"index.html": index(title), "openapi.yaml": spec}
	entries, err := fs.ReadDir(assets, "swaggerui")
	if err != nil {
		return nil, err
	}
	for _, e := range entries {
		data, err := assets.ReadFile("swaggerui/" + e.Name())
		if err != nil {
			return nil, err
		}
		files[e.Name()] = data
	}
	written := make([]string, 0, len(files))
	for name, data := range files {
		if err := os.WriteFile(filepath.Join(dir, name), data, 0o644); err != nil {
			return written, err
		}
		written = append(written, name)
	}
	return written, nil
}
