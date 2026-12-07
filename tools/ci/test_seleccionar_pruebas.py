#!/usr/bin/env python3
"""Pruebas unitarias del selector CI-OPT-01; usan solo stdlib y repos Git temporales."""
import json
import os
import subprocess
import tempfile
import unittest
from pathlib import Path

from seleccionar_pruebas import (
    DEFAULT_MAP, build_plan, changed_paths, check_suite_coverage, compare_plan,
    load_map, match_rule, parse_actual_log,
)

DATA = load_map(DEFAULT_MAP)


class SelectorRulesTests(unittest.TestCase):
    def plan(self, paths, status="DETERMINADO"):
        return build_plan(paths, {"status": status, "reason": "fixture"}, DATA)

    def test_map_covers_every_required_test_in_test_all(self):
        repo_root = DEFAULT_MAP.parents[2]
        ok, missing, stale, missing_files = check_suite_coverage(repo_root / "tools" / "test_all.sh", DATA)
        self.assertTrue(ok, f"no mapeadas={missing}; obsoletas={stale}; archivos ausentes={missing_files}")

    def test_every_matrix_rule_has_a_route_fixture(self):
        fixtures = {
            "A1": ".github/workflows/pages.yml",
            "A2": "src/tei2/asignatura.json",
            "A3": "src/tei2/pau/config.json",
            "A4": "src/tei2/maquinas-termicas/index.html",
            "A5": "src/tei2/neumatica/index.html",
            "A6": "src/tei2/automaticos/index.html",
            "A7": "src/tei2/materiales/index.html",
            "A8": "src/tei2/alterna/index.html",
            "A9": "src/tei2/digital-combinacional/logic.js",
            "A10": "src/tei2/digital-secuencial/index.html",
            "A11": "src/tei2/estructuras/index.html",
            "A12": "src/tei2/informaticos/index.html",
            "A13": "src/tei2/neumatica/lab.json",
            "A14": "tools/gen_banco_maquinas_termicas.py",
            "A15": "src/curriculo/plan.json",
            "A16": "src/f2/profesorado.js",
            "A17": "tools/guarda_f2.py",
            "A18": "tools/test_func.py",
            "A19": "docs/engineering/nota.md",
            "A20": "unclassified/component.ts",
            "A21": "src/tei2/consulta.json",
        }
        self.assertEqual(set(fixtures), {f"A{i}" for i in range(1, 22)})
        for expected, path in fixtures.items():
            with self.subTest(rule=expected):
                rule, tests, unknown = match_rule(path, DATA)
                self.assertEqual(rule["id"], expected)
                if expected == "A20":
                    self.assertTrue(unknown)
                else:
                    self.assertFalse(unknown)
                    self.assertTrue(tests or rule.get("global") or rule.get("no_tests"))

    def test_assignment_config_is_global(self):
        p = self.plan(["src/tei2/asignatura.json"])
        self.assertEqual(p["status"], "GLOBAL")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])

    def test_documentation_only_selects_no_executable_test(self):
        p = self.plan(["docs/engineering/NOTA.md", "README.md"])
        self.assertEqual(p["status"], "NO_APLICA")
        self.assertEqual(p["selected_tests"], [])
        self.assertEqual(set(p["no_aplica_tests"]), set(DATA["global_test_set"]))
        self.assertTrue(all(x["rule"] == "A19" for x in p["path_decisions"]))

    def test_f1_neumatica_includes_bank_contracts(self):
        p = self.plan(["src/tei2/neumatica/teoria.html"])
        self.assertEqual(set(p["selected_tests"]), {"test_neumatica", *DATA["bank_contract_tests"]})
        self.assertEqual(p["status"], "SELECCION_SELECTIVA_PROPUESTA")

    def test_f2_catalogue_change_does_not_select_f1(self):
        p = self.plan(["src/curriculo/clm-d83-2022/ti.json"])
        self.assertEqual(set(p["selected_tests"]), {"test_curriculo", "test_catalogos", "test_fuentes", "test_profesorado", "test_fuentes_enlaces"})
        self.assertFalse(any(x.startswith("test_neumatica") for x in p["selected_tests"]))

    def test_f2_source_validator_selects_f2_contracts(self):
        p = self.plan(["tools/validar_fuentes.py"])
        self.assertEqual(set(p["selected_tests"]), {
            "test_curriculo", "test_catalogos", "test_fuentes", "test_profesorado", "test_fuentes_enlaces"
        })
        self.assertEqual(p["scopes"], ["F2"])

    def test_catalog_validator_is_classified_and_selects_f2_contracts(self):
        # antes caía en A20 (indeterminada) y ponía en rojo el paso de comparación del CI
        p = self.plan(["tools/validar_catalogos.py"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A15")
        self.assertNotEqual(p["status"], "INDETERMINADO")
        self.assertEqual(p["scopes"], ["F2"])
        self.assertEqual(set(p["selected_tests"]), {
            "test_curriculo", "test_catalogos", "test_fuentes", "test_profesorado", "test_fuentes_enlaces"
        })

    def test_gitignore_is_global_not_indeterminate(self):
        p = self.plan([".gitignore"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A1")
        self.assertEqual(p["status"], "GLOBAL")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])

    def test_f2_source_validator_is_classified_as_f2(self):
        p = self.plan(["tools/validar_fuentes.py"])
        self.assertEqual(p["scopes"], ["F2"])
        self.assertEqual(set(p["selected_tests"]), {
            "test_curriculo", "test_catalogos", "test_fuentes", "test_profesorado", "test_fuentes_enlaces"
        })

    def test_consulta_json_and_link_helpers_select_shared_contracts(self):
        expected_by_path = {
            "src/tei2/consulta.json": {"test_fuentes_enlaces", "test_nucleo"},
            "src/tei2/alterna/consulta.json": {
                "test_fuentes_enlaces", "test_nucleo", "test_alterna",
                *DATA["bank_contract_tests"],
            },
            "tools/fuentes_enlaces.py": {"test_fuentes_enlaces", "test_nucleo"},
        }
        for path, expected in expected_by_path.items():
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(p["status"], "SELECCION_SELECTIVA_PROPUESTA")
                self.assertEqual(set(p["selected_tests"]), expected)
                self.assertEqual(p["scopes"], ["compartido"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A21")

    def test_lab_json_is_shared_and_includes_f1_and_f2_contracts(self):
        p = self.plan(["src/tei2/neumatica/lab.json"])
        expected = {"test_neumatica", "test_curriculo", "test_profesorado", *DATA["bank_contract_tests"]}
        self.assertEqual(set(p["selected_tests"]), expected)
        self.assertIn("compartido", p["scopes"])

    def test_digital_combinacional_includes_symlink_consumers(self):
        p = self.plan(["src/tei2/digital-combinacional/logic.js"])
        expected = {"test_digital", "test_secuencial", "test_ligeros", *DATA["bank_contract_tests"]}
        self.assertEqual(set(p["selected_tests"]), expected)

    def test_pau_change_selects_explicit_pau_regressions(self):
        p = self.plan(["src/tei2/pau/config.json"])
        self.assertEqual(set(p["selected_tests"]), {
            "test_validar_pau", "test_convocatorias", "test_pau_v1",
            "test_makeexam", "test_backup", "test_nucleo",
            "test_pau_store", "test_pau_v2", "test_pau_v2_validator"
        })

    def test_workflow_change_selects_global(self):
        p = self.plan([".github/workflows/pages.yml"])
        self.assertTrue(p["global_required"])
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])
        self.assertEqual(p["status"], "GLOBAL")

    def test_selector_implementation_change_selects_global(self):
        p = self.plan(["tools/ci/seleccionar_pruebas.py"])
        self.assertEqual(p["status"], "GLOBAL")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])

    def test_mixed_docs_and_f2_is_union_not_docs_noop(self):
        p = self.plan(["docs/nota.md", "src/f2/profesorado.js"])
        self.assertEqual(set(p["selected_tests"]), {"test_profesorado"})
        self.assertEqual(p["status"], "SELECCION_SELECTIVA_PROPUESTA")

    def test_unknown_route_forces_global_and_indeterminate(self):
        p = self.plan(["mystery/new_component.ts"])
        self.assertEqual(p["status"], "INDETERMINADO")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])
        self.assertTrue(p["global_required"])

    def test_unknown_lab_metadata_forces_global(self):
        p = self.plan(["src/tei2/new-lab/lab.json"])
        self.assertEqual(p["status"], "INDETERMINADO")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])

    def test_unmapped_test_file_forces_global(self):
        p = self.plan(["tools/test_new_feature.py"])
        self.assertEqual(p["status"], "INDETERMINADO")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])

    def test_no_changes_has_no_selection_but_is_not_pass(self):
        p = self.plan([])
        self.assertEqual(p["status"], "SIN_CAMBIOS")
        self.assertEqual(p["selected_tests"], [])
        self.assertEqual(len(p["no_aplica_tests"]), len(DATA["global_test_set"]))

    def test_missing_git_reference_forces_global(self):
        p = self.plan(None, status="INDETERMINADO")
        self.assertEqual(p["status"], "INDETERMINADO")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])


class GitReferenceTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name)
        subprocess.run(["git", "init", "-q", "-b", "main"], cwd=self.repo, check=True)
        subprocess.run(["git", "config", "user.email", "test@example.invalid"], cwd=self.repo, check=True)
        subprocess.run(["git", "config", "user.name", "Selector Test"], cwd=self.repo, check=True)
        (self.repo / "docs").mkdir()
        (self.repo / "docs" / "base.md").write_text("base\n")
        self.commit("base")

    def tearDown(self):
        self.tmp.cleanup()

    def commit(self, message):
        subprocess.run(["git", "add", "-A"], cwd=self.repo, check=True)
        subprocess.run(["git", "commit", "-qm", message], cwd=self.repo, check=True)

    def test_explicit_base_reads_changed_paths(self):
        base = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=self.repo, text=True).strip()
        (self.repo / "docs" / "base.md").write_text("changed\n")
        (self.repo / "src").mkdir()
        (self.repo / "src" / "f2.txt").write_text("new\n")
        self.commit("changes")
        paths, info = changed_paths(self.repo, base=base)
        self.assertEqual(paths, ["docs/base.md", "src/f2.txt"])
        self.assertEqual(info["status"], "DETERMINADO")

    def test_invalid_explicit_base_is_indeterminate(self):
        paths, info = changed_paths(self.repo, base="deadbeef")
        self.assertIsNone(paths)
        self.assertEqual(info["status"], "INDETERMINADO")

    def test_valid_but_unrelated_explicit_base_is_indeterminate(self):
        base = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=self.repo, text=True).strip()
        subprocess.run(["git", "checkout", "--orphan", "unrelated"], cwd=self.repo, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        (self.repo / "unrelated.txt").write_text("other\\n")
        self.commit("unrelated")
        paths, info = changed_paths(self.repo, base=base)
        self.assertIsNone(paths)
        self.assertEqual(info["status"], "INDETERMINADO")
        self.assertIn("no es ancestro", info["reason"])

    def test_missing_base_ref_is_indeterminate(self):
        paths, info = changed_paths(self.repo, base_ref="origin/main")
        self.assertIsNone(paths)
        self.assertIn("No existe", info["reason"])

    def test_no_common_ancestor_is_indeterminate(self):
        subprocess.run(["git", "checkout", "--orphan", "unrelated"], cwd=self.repo, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        (self.repo / "unrelated.txt").write_text("other\n")
        self.commit("unrelated")
        paths, info = changed_paths(self.repo, base_ref="main")
        self.assertIsNone(paths)
        self.assertEqual(info["status"], "INDETERMINADO")
        self.assertIn("ancestro común", info["reason"])

    def test_rename_is_reported_as_delete_and_add(self):
        base = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=self.repo, text=True).strip()
        (self.repo / "docs" / "base.md").unlink()
        (self.repo / "docs" / "renamed.md").write_text("base\n")
        self.commit("rename")
        paths, _ = changed_paths(self.repo, base=base)
        self.assertEqual(paths, ["docs/base.md", "docs/renamed.md"])


class ActualRunComparisonTests(unittest.TestCase):
    def test_trace_parses_python_and_node_tests_and_failure(self):
        log = """
+ python3 tools/test_func.py
=== test_func
+ node tools/test_pau_store.mjs
+ python3 tools/test_pau_v2_validator.py
FALLAN: test_pau_v2_validator
"""
        actual = parse_actual_log(log, 1)
        self.assertEqual(actual["executed_tests"], ["test_func", "test_pau_store", "test_pau_v2_validator"])
        self.assertEqual(actual["test_results"]["test_func"], "PASS")
        self.assertEqual(actual["test_results"]["test_pau_v2_validator"], "FAIL")
        self.assertEqual(actual["suite_status"], "FAIL")

    def test_success_marker_marks_executed_tests_pass(self):
        actual = parse_actual_log("+ python3 tools/test_func.py\nTODAS LAS PRUEBAS OK\n", 0)
        self.assertEqual(actual["test_results"]["test_func"], "PASS")
        self.assertEqual(actual["suite_status"], "PASS")

    def test_comparison_does_not_treat_unselected_as_pass(self):
        plan = build_plan(["docs/nota.md"], {"status": "DETERMINADO"}, DATA)
        actual = parse_actual_log("+ python3 tools/test_func.py\nTODAS LAS PRUEBAS OK\n", 0)
        result = compare_plan(plan, actual, DATA)
        by_id = {x["test"]: x for x in result["comparison"]}
        self.assertEqual(by_id["test_func"]["proposed"], "NO APLICA")
        self.assertEqual(by_id["test_func"]["actual"], "PASS")
        self.assertEqual(by_id["test_func"]["comparison"], "EJECUTADA_FUERA_DE_SELECCION")
        self.assertEqual(by_id["test_neumatica"]["actual"], "OMITIDA")

    def test_conditional_test_absence_is_omitted_not_pass(self):
        plan = build_plan(["docs/nota.md"], {"status": "DETERMINADO"}, DATA)
        actual = parse_actual_log("TODAS LAS PRUEBAS OK\n", 0)
        result = compare_plan(plan, actual, DATA)
        optional = next(x for x in result["comparison"] if x["test"] == "test_equiv")
        self.assertEqual(optional["actual"], "OMITIDA")
        self.assertEqual(optional["comparison"], "OMITIDA_CONDICIONAL")


if __name__ == "__main__":
    unittest.main(verbosity=2)
