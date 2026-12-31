package control

import (
	"encoding/json"
	"net/http"
	"slices"
	"strconv"
	"strings"

	"github.com/demola234/tiny-tools/mock_machina/internal/config"
	"github.com/demola234/tiny-tools/mock_machina/internal/model"
)

// Setting is one line of the Settings view: what the mock runs with, and
// where that came from (a flag, config.yaml, a default). start fills them
// in; the control token's value is never one of them.
type Setting struct {
	Name  string
	Value string
	From  string
}

// SetSettings records the settings the mock started with. Call it before
// serving, like SetGRPC.
func (a *API) SetSettings(s []Setting) { a.settings = s }

// configForm edits config.yaml's proxy, seed and locale (Phase 10a, step 7).
type configForm struct {
	Hash    string
	Proxy   string
	Seed    string
	Locale  string
	Locales []string
	Host    string
	Port    int
	Notice  string
	Error   string
}

type settingsPage struct {
	page
	Settings []Setting
	Sections []settingGroup
	Config   configForm
}

// settingGroup is one block of the Settings page.
type settingGroup struct {
	ID, Title, Lead string
	Rows            []settingRow
}

type settingRow struct {
	Name, Value, From, Desc string
}

// settingMeta places each reported setting in a block and says what it does.
var settingMeta = map[string]struct{ group, desc string }{
	"Address":              {"server", "Where the mock listens. Host and port change in config.yaml, then restart."},
	"Project folder":       {"server", "The .mockmachina folder this mock serves."},
	"Watching for changes": {"server", "How often files are checked; a change reloads the mock."},
	"gRPC":                 {"server", "Where gRPC calls are answered."},
	"Real backend":         {"responses", "Where routes served from the real backend, and paths no route covers, go."},
	"Seed":                 {"responses", "Fixes fake data and random picks, so a run repeats."},
	"Locale":               {"responses", "Which fake names, phone numbers and addresses templates use."},
	"CORS headers":         {"responses", "Lets browser apps on other origins call the mock."},
	"X-Mock headers":       {"responses", "X-Mock-State and X-Mock-Route on every answer."},
	"Request validation":   {"responses", "Requests that break a route's request schema get a 400."},
	"Network profile":      {"responses", "How bad the network is pretended to be."},
	"Hosted mode":          {"access", "Files come from a deployed commit, so editing is off."},
	"Outbound requests":    {"access", "Where webhooks and the real backend may connect."},
	"Trusted proxies":      {"access", "Which reverse proxies are believed about who the client is."},
	"Control token":        {"access", "Needed by the dashboard and control API from other machines. Its value is never shown."},
}

var settingGroups = []settingGroup{
	{ID: "server", Title: "Server", Lead: "Where the mock runs and what it serves."},
	{ID: "responses", Title: "Responses", Lead: "How answers are made."},
	{ID: "access", Title: "Access and safety", Lead: "Who can reach the mock, and what it may reach."},
}

// groupSettings sorts the settings into the page's blocks.
func groupSettings(list []Setting, grpc string) []settingGroup {
	if grpc != "" {
		list = append(list, Setting{Name: "gRPC", Value: grpc})
	}
	groups := slices.Clone(settingGroups)
	for _, s := range list {
		meta, ok := settingMeta[s.Name]
		if !ok {
			meta.group = "server"
		}
		for i := range groups {
			if groups[i].ID == meta.group {
				groups[i].Rows = append(groups[i].Rows, settingRow{Name: s.Name, Value: s.Value, From: s.From, Desc: meta.desc})
			}
		}
	}
	return slices.DeleteFunc(groups, func(g settingGroup) bool { return len(g.Rows) == 0 })
}

func (a *API) configForm() configForm {
	c := a.project.Load().Config
	f := configForm{Hash: config.ConfigHash(a.opts.Dir), Proxy: c.Proxy, Locale: c.Locale, Locales: model.Locales(), Host: c.Host, Port: c.Ports.Mock}
	if c.Seed != 0 {
		f.Seed = strconv.FormatUint(c.Seed, 10)
	}
	return f
}

func (a *API) settingsView(w http.ResponseWriter, req *http.Request) {
	render(w, "settings", http.StatusOK, settingsPage{page: a.page(req, "Settings"), Settings: a.settingsNow(), Sections: groupSettings(a.settingsNow(), a.grpc), Config: a.configForm()})
}

// configEditFromForm sends only the fields that changed.
func configEditFromForm(req *http.Request, c model.Config) (config.ConfigEdit, error) {
	var e config.ConfigEdit
	if p := strings.TrimSpace(req.FormValue("proxy")); p != c.Proxy {
		e.Proxy = &p
	}
	seed := uint64(0)
	if s := strings.TrimSpace(req.FormValue("seed")); s != "" {
		n, err := strconv.ParseUint(s, 10, 64)
		if err != nil {
			return e, &formError{"seed " + strconv.Quote(s) + " isn't a whole number"}
		}
		seed = n
	}
	if seed != c.Seed {
		e.Seed = &seed
	}
	if l := req.FormValue("locale"); l != c.Locale {
		e.Locale = &l
	}
	return e, nil
}

func (a *API) setConfig(e config.ConfigEdit, hash string, dryRun bool) (config.Edited, *failure) {
	if f := a.writable(); f != nil {
		return config.Edited{}, f
	}
	ed, err := config.SetConfig(a.opts.Dir, e, config.EditOptions{ExpectHash: hash, DryRun: dryRun})
	return ed, editFailure(err)
}

func (a *API) saveConfigFromUI(w http.ResponseWriter, req *http.Request) {
	sp := settingsPage{page: a.page(req, "Settings"), Settings: a.settingsNow(), Sections: groupSettings(a.settingsNow(), a.grpc), Config: a.configForm()}
	form := &sp.Config
	form.Hash, form.Proxy, form.Seed, form.Locale = req.FormValue("hash"), req.FormValue("proxy"), req.FormValue("seed"), req.FormValue("locale")
	e, err := configEditFromForm(req, a.project.Load().Config)
	var f *failure
	if err != nil {
		f = &failure{http.StatusBadRequest, problem{Error: "bad_edit", Detail: err.Error()}}
	} else {
		var ed config.Edited
		if ed, f = a.setConfig(e, form.Hash, false); f == nil {
			form.Hash = ed.Hash
			form.Notice = "Saved to config.yaml. The proxy and locale apply as soon as the mock reloads it; a new seed applies when the mock restarts."
			toast(w, form.Notice)
		}
	}
	if f != nil {
		form.Error = failureText(f)
	}
	render(w, "settings", http.StatusOK, sp)
}

type configEditRequest struct {
	Hash   string  `json:"hash"`
	Proxy  *string `json:"proxy"`
	Seed   *uint64 `json:"seed"`
	Locale *string `json:"locale"`
}

func (a *API) patchConfig(w http.ResponseWriter, req *http.Request) {
	var body configEditRequest
	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, problem{Error: "bad_request", Detail: `send the fields to change, like {"proxy": "http://localhost:8080"}`})
		return
	}
	ed, f := a.setConfig(config.ConfigEdit{Proxy: body.Proxy, Seed: body.Seed, Locale: body.Locale}, body.Hash, req.URL.Query().Get("dry_run") == "1")
	if f != nil {
		f.writeJSON(w)
		return
	}
	writeJSON(w, http.StatusOK, editedView{File: ed.File, Hash: ed.Hash})
}

// settingsNow is the settings start reported, plus what can change while
// the mock runs.
func (a *API) settingsNow() []Setting {
	if len(a.settings) == 0 {
		return nil
	}
	out := slices.Clone(a.settings)
	n := a.opts.Memory.Network()
	from := "the top bar, a scenario or PUT /__mockmachina/network; reset puts back normal"
	for _, c := range networkChoices {
		if c.Value == string(n) {
			out = append(out, Setting{Name: "Network profile", Value: c.Label, From: from})
		}
	}
	return out
}
