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
    classify_scope, load_map, match_rule, parse_actual_log,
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
            "A22": "src/tei1/asignatura.json",
            "A23": "src/tei1/corriente-continua/theory.js",
            "A24": "tools/gen_libro_xlsx.js",
            "A25": "src/tei1/mecanismos/theory.js",
            "A26": "src/tei1/programacion/theory.js",
            "A27": "src/curriculo/inventario_docencia.json",
            "A28": "src/dsdo/asignatura.json",
            "A29": "src/dsdo/redes/theory.js",
            "A30": "src/dsdo/dispositivos/theory.js",
            "A31": "src/dsdo/programacion/theory.js",
            "A32": "src/dsdo/seguridad/theory.js",
            "A33": "src/dsdo/contenidos/theory.js",
            "A34": "src/dsdo/ciudadania/theory.js",
            "A35": "src/dsdo/f2/correspondencias.json",
            "A36": "src/curriculo/clm-d83-2022/dsdo.json",
            "A37": "src/tei1/materiales/theory.js",
            "A38": "src/tei1/automaticos/theory.js",
            "A39": "src/tei1/sostenible/theory.js",
            "A40": "src/tei1/proyectos/theory.js",
            "A41": "src/tei1/f2/correspondencias.json",
            "A42": "src/dasp/digitalizacion/theory.js",
            "A43": "src/dasp/asignatura.json",
            "A44": "src/dasp/habilitadoras/theory.js",
            "A45": "src/dasp/nube/theory.js",
            "A46": "src/dasp/datos/theory.js",
            "A47": "src/dasp/ia/theory.js",
            "A48": "src/dasp/proyecto/theory.js",
            "A49": "src/pror/electronica/theory.js",
            "A50": "src/pror/asignatura.json",
            "A51": "src/pror/programacion/theory.js",
            "A52": "src/pror/automatizacion/theory.js",
            "A53": "src/pror/diseno/theory.js",
            "A54": "src/pror/sostenible/theory.js",
            "A55": "src/pror/proyecto/theory.js",
            "A56": "src/tecd/electricidad/theory.js",
            "A57": "src/tecd/asignatura.json",
            "A58": "src/tecd/estructuras-mecanismos/theory.js",
            "A59": "src/tecd/materiales-taller/theory.js",
            "A60": "src/tecd/comunicacion/theory.js",
            "A61": "src/tecd/programacion-robotica/theory.js",
            "A62": "src/tecd/entorno-digital/theory.js",
            "A63": "src/tecd/tecnologia-sostenible/theory.js",
            "A64": "src/tecd/proyecto/theory.js",
            "A65": "src/tecd/f2/avisos.json",
            "A66": "src/pror/f2/correspondencias.json",
            "A67": "src/curriculo/clm-d82-2022/pror.json",
            "A68": "src/desd/aula-virtual/theory.js",
            "A69": "src/desd/asignatura.json",
            "A70": "src/desd/buscar-internet/theory.js",
            "A71": "src/desd/textos-presentaciones/theory.js",
            "A72": "src/desd/imagen-sonido-video/theory.js",
            "A73": "src/desd/programacion-creativa/theory.js",
            "A74": "src/dasp/f2/correspondencias.json",
            "A75": "src/curriculo/clm-rd659-2023/dasp.json",
            "A76": "herramientas/programacion/modelo.js",
        }
        self.assertEqual(set(fixtures), {f"A{i}" for i in range(1, 77)})
        for expected, path in fixtures.items():
            with self.subTest(rule=expected):
                rule, tests, unknown = match_rule(path, DATA)
                self.assertEqual(rule["id"], expected)
                if expected == "A20":
                    self.assertTrue(unknown)
                else:
                    self.assertFalse(unknown)
                    self.assertTrue(tests or rule.get("global") or rule.get("no_tests"))

    def test_inventory_selects_its_contract_and_portal(self):
        for path in ("src/curriculo/inventario_docencia.json", "tools/inventario_docencia.py"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertIn("test_inventario_docencia", p["selected_tests"])
                self.assertIn("test_portales_docencia", p["selected_tests"])
                self.assertIn("test_modelo_evaluacion", p["selected_tests"])

    def test_assignment_config_is_global(self):
        p = self.plan(["src/tei2/asignatura.json"])
        self.assertEqual(p["status"], "GLOBAL")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])

    def test_documentation_only_selects_no_executable_test(self):
        p = self.plan(["docs/engineering/NOTA.md", "README.md", "CLAUDE.md"])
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
            "test_pau_store", "test_pau_v2", "test_pau_v2_validator",
            "test_pau_multiconv"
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
        self.assertEqual(set(p["selected_tests"]), {"test_profesorado", "test_dsdo_f2", "test_eso_f2", "test_dasp_f2", "test_modelo_evaluacion"})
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

    # ---- TI I (PR independiente de CI-OPT-01; no toca la corrección A21/A8 de la PR #29) ----
    TI1_TESTS = ["test_tei1_cc", "test_aislamiento", "test_build_seguro"]

    def test_ti1_tests_are_required_and_in_the_global_set(self):
        by_id = {x["id"]: x for x in DATA["suite_tests"]}
        for tid in self.TI1_TESTS:
            with self.subTest(test=tid):
                self.assertIn(tid, DATA["global_test_set"])
                self.assertTrue(by_id[tid]["required"])
                self.assertEqual(by_id[tid]["path"], f"tools/{tid}.py")
                self.assertTrue((DEFAULT_MAP.parents[2] / by_id[tid]["path"]).is_file())
        self.assertEqual(DATA["global_test_set"], [x["id"] for x in DATA["suite_tests"]])
        self.assertEqual(len(DATA["global_test_set"]), len(set(DATA["global_test_set"])))

    def test_every_test_file_in_tools_is_mapped_or_optional(self):
        # una prueba nueva sin declarar no puede quedar fuera del mapa en silencio
        tools = DEFAULT_MAP.parents[1]
        archivos = {p.stem for p in tools.glob("test_*.py")} | {p.stem for p in tools.glob("test_*.mjs")}
        declaradas = set(DATA["global_test_set"]) | {x["id"] for x in DATA["optional_tests"]}
        self.assertEqual(sorted(archivos - declaradas), [])
        self.assertEqual(sorted(x for x in declaradas if x not in archivos), [])

    def test_ti1_assignment_config_is_global(self):
        p = self.plan(["src/tei1/asignatura.json"])
        self.assertEqual(p["status"], "GLOBAL")
        self.assertEqual(p["selected_tests"], DATA["global_test_set"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A22")
        self.assertEqual(p["scopes"], ["compartido"])

    def test_ti1_lab_change_selects_ti1_tests_only(self):
        for path in ("src/tei1/corriente-continua/theory.js", "src/tei1/corriente-continua/lab.json", "src/tei1/corriente-continua/banco.js"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(p["status"], "SELECCION_SELECTIVA_PROPUESTA")
                self.assertEqual(set(p["selected_tests"]), set(self.TI1_TESTS))
                self.assertEqual(p["path_decisions"][0]["rule"], "A23")
                self.assertEqual(p["scopes"], ["F1"])
                self.assertFalse(p["global_required"])

    def test_ti1_programacion_change_selects_its_own_test_only(self):
        for path in ("src/tei1/programacion/theory.js", "src/tei1/programacion/prog.js", "src/tei1/programacion/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(p["status"], "SELECCION_SELECTIVA_PROPUESTA")
                self.assertEqual(set(p["selected_tests"]), {"test_tei1_prog", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_tei1_cc", p["selected_tests"])
                self.assertNotIn("test_tei1_mec", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A26")
                self.assertFalse(p["global_required"])


    def test_tei1_materiales_change_selects_its_own_test_only(self):
        for path in ("src/tei1/materiales/theory.js", "src/tei1/materiales/mat.js", "src/tei1/materiales/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tei1_mat", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_tei1_mec", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A37")
                self.assertFalse(p["global_required"])

    def test_tei1_automaticos_change_selects_its_own_test_only(self):
        for path in ("src/tei1/automaticos/theory.js", "src/tei1/automaticos/auto.js", "src/tei1/automaticos/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tei1_auto", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_tei1_mat", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A38")
                self.assertFalse(p["global_required"])

    def test_tei1_sostenible_change_selects_its_own_test_only(self):
        for path in ("src/tei1/sostenible/theory.js", "src/tei1/sostenible/sos.js", "src/tei1/sostenible/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tei1_sos", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_tei1_auto", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A39")
                self.assertFalse(p["global_required"])

    def test_tei1_proyectos_change_selects_its_own_test_only(self):
        for path in ("src/tei1/proyectos/theory.js", "src/tei1/proyectos/pry.js", "src/tei1/proyectos/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tei1_proy", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_tei1_sos", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A40")
                self.assertFalse(p["global_required"])
    def test_dsdo_redes_change_selects_its_own_test_only(self):
        for path in ("src/dsdo/redes/theory.js", "src/dsdo/redes/net.js", "src/dsdo/redes/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(p["status"], "SELECCION_SELECTIVA_PROPUESTA")
                self.assertEqual(set(p["selected_tests"]), {"test_dsdo_redes", "test_aislamiento", "test_build_seguro"})
                self.assertFalse({"test_tei1_cc", "test_tei1_mec", "test_tei1_prog"} & set(p["selected_tests"]))
                self.assertEqual(p["path_decisions"][0]["rule"], "A29")
                self.assertFalse(p["global_required"])

    def test_dsdo_dispositivos_change_selects_its_own_test_only(self):
        for path in ("src/dsdo/dispositivos/theory.js", "src/dsdo/dispositivos/dev.js", "src/dsdo/dispositivos/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dsdo_dispositivos", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_dsdo_redes", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A30")
                self.assertFalse(p["global_required"])

    def test_dsdo_programacion_copy_is_independent_from_ti1(self):
        p = self.plan(["src/dsdo/programacion/prog.js"])
        self.assertEqual(set(p["selected_tests"]), {"test_dsdo_programacion", "test_aislamiento", "test_build_seguro"})
        self.assertEqual(p["path_decisions"][0]["rule"], "A31")
        self.assertFalse(p["global_required"])
        p = self.plan(["src/tei1/programacion/prog.js"])
        self.assertNotIn("test_dsdo_programacion", p["selected_tests"])

    def test_dsdo_seguridad_change_selects_its_own_test_only(self):
        for path in ("src/dsdo/seguridad/theory.js", "src/dsdo/seguridad/sec.js", "src/dsdo/seguridad/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dsdo_seguridad", "test_aislamiento", "test_build_seguro"})
                self.assertEqual(p["path_decisions"][0]["rule"], "A32")
                self.assertFalse(p["global_required"])

    def test_dsdo_contenidos_change_selects_its_own_test_only(self):
        for path in ("src/dsdo/contenidos/theory.js", "src/dsdo/contenidos/cont.js", "src/dsdo/contenidos/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dsdo_contenidos", "test_aislamiento", "test_build_seguro"})
                self.assertEqual(p["path_decisions"][0]["rule"], "A33")
                self.assertFalse(p["global_required"])

    def test_dsdo_ciudadania_change_selects_its_own_test_only(self):
        for path in ("src/dsdo/ciudadania/theory.js", "src/dsdo/ciudadania/ciu.js", "src/dsdo/ciudadania/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dsdo_ciudadania", "test_aislamiento", "test_build_seguro"})
                self.assertEqual(p["path_decisions"][0]["rule"], "A34")
                self.assertFalse(p["global_required"])

    def test_dsdo_f2_change_selects_f2_and_portal_tests(self):
        p = self.plan(["src/dsdo/f2/correspondencias.json"])
        self.assertEqual(set(p["selected_tests"]), {"test_dsdo_f2", "test_profesorado", "test_portales_docencia", "test_aislamiento", "test_build_seguro"})
        self.assertEqual(p["path_decisions"][0]["rule"], "A35")
        self.assertFalse(p["global_required"])
        for path in ("src/curriculo/clm-d83-2022/dsdo.json", "src/f2/profesorado.js", "src/f2/motor/evaluacion.js"):
            with self.subTest(path=path):
                self.assertIn("test_dsdo_f2", self.plan([path])["selected_tests"])
        self.assertEqual(self.plan(["src/curriculo/clm-d83-2022/dsdo.json"])["path_decisions"][0]["rule"], "A36")
        for path in ("src/curriculo/clm-d83-2022/ti.json", "src/curriculo/clm-d83-2022/ti1.json"):
            with self.subTest(path=path):
                self.assertNotIn("test_dsdo_f2", self.plan([path])["selected_tests"])

    def test_eso_f2_change_selects_f2_and_portal_contracts(self):
        for sid in ("pror", "tecd", "desd"):
            with self.subTest(sid=sid):
                p = self.plan([f"src/{sid}/f2/correspondencias.json"])
                self.assertEqual(set(p["selected_tests"]), {"test_eso_f2", "test_profesorado", "test_portales_docencia", "test_aislamiento", "test_build_seguro"})
                self.assertEqual(p["path_decisions"][0]["rule"], "A66")
                self.assertFalse(p["global_required"])
                self.assertEqual(self.plan([f"src/{sid}/f2/avisos.json"])["path_decisions"][0]["rule"], "A65")
                cat = self.plan([f"src/curriculo/clm-d82-2022/{sid}.json"])
                self.assertEqual(cat["path_decisions"][0]["rule"], "A67")
                self.assertIn("test_eso_f2", cat["selected_tests"])
        self.assertNotIn("test_eso_f2", self.plan(["src/curriculo/clm-d83-2022/dsdo.json"])["selected_tests"])

    def test_dasp_f2_change_selects_f2_and_portal_contracts(self):
        p = self.plan(["src/dasp/f2/correspondencias.json"])
        self.assertEqual(self.plan(["src/f2/calculadora_fp.js"])["path_decisions"][0]["rule"], "A24")
        self.assertEqual(self.plan(["src/f2/evaluaciones_fp.json"])["path_decisions"][0]["rule"], "A24")
        self.assertIn("test_plantilla_fp", self.plan(["src/f2/motor/libro_fp.js"])["selected_tests"])
        self.assertEqual(set(p["selected_tests"]), {"test_dasp_f2", "test_fp_web", "test_plantilla_fp", "test_profesorado", "test_portales_docencia", "test_aislamiento", "test_build_seguro"})
        self.assertEqual(p["path_decisions"][0]["rule"], "A74")
        self.assertFalse(p["global_required"])
        self.assertEqual(self.plan(["src/dasp/f2/avisos.json"])["path_decisions"][0]["rule"], "A65")
        cat = self.plan(["src/curriculo/clm-rd659-2023/dasp.json"])
        self.assertEqual(cat["path_decisions"][0]["rule"], "A75")
        self.assertIn("test_dasp_f2", cat["selected_tests"])
        self.assertNotIn("test_dasp_f2", self.plan(["src/desd/f2/correspondencias.json"])["selected_tests"])

    def test_ti1_f2_change_selects_f2_and_portal_contracts(self):
        p = self.plan(["src/tei1/f2/correspondencias.json"])
        self.assertEqual(set(p["selected_tests"]), {"test_tei1_f2", "test_profesorado", "test_portales_docencia", "test_aislamiento", "test_build_seguro"})
        self.assertEqual(p["path_decisions"][0]["rule"], "A41")
        self.assertFalse(p["global_required"])
        self.assertEqual(p["scopes"], ["F2"])
        self.assertEqual(classify_scope("src/tei1/f2/correspondencias.json"), "F2")

    def test_dsdo_shared_config_and_unknown_paths_are_global(self):
        p = self.plan(["src/dsdo/asignatura.json"])
        self.assertTrue(p["global_required"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A28")
        p = self.plan(["src/dsdo/lab-nuevo/theory.js"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A20")
        self.assertTrue(p["global_required"])

    def test_dasp_digitalizacion_change_selects_its_own_test_only(self):
        for path in ("src/dasp/digitalizacion/theory.js", "src/dasp/digitalizacion/dig.js", "src/dasp/digitalizacion/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dasp_dig", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_dsdo_redes", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A42")
                self.assertFalse(p["global_required"])
                self.assertNotIn("test_dasp_thd", p["selected_tests"])
                self.assertNotIn("test_dasp_nub", p["selected_tests"])

    def test_dasp_habilitadoras_change_selects_its_own_test_only(self):
        for path in ("src/dasp/habilitadoras/theory.js", "src/dasp/habilitadoras/thd.js", "src/dasp/habilitadoras/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dasp_thd", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_dasp_dig", p["selected_tests"])
                self.assertNotIn("test_dasp_nub", p["selected_tests"])
                self.assertNotIn("test_dsdo_redes", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A44")
                self.assertFalse(p["global_required"])

    def test_dasp_nube_change_selects_its_own_test_only(self):
        for path in ("src/dasp/nube/theory.js", "src/dasp/nube/nub.js", "src/dasp/nube/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dasp_nub", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_dasp_dig", p["selected_tests"])
                self.assertNotIn("test_dasp_thd", p["selected_tests"])
                self.assertNotIn("test_dsdo_redes", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A45")
                self.assertFalse(p["global_required"])

    def test_dasp_datos_change_selects_its_own_test_only(self):
        for path in ("src/dasp/datos/theory.js", "src/dasp/datos/dat.js", "src/dasp/datos/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dasp_dat", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_dasp_dig", "test_dasp_thd", "test_dasp_nub", "test_dsdo_redes"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A46")
                self.assertFalse(p["global_required"])

    def test_dasp_ia_change_selects_its_own_test_only(self):
        for path in ("src/dasp/ia/theory.js", "src/dasp/ia/ial.js", "src/dasp/ia/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dasp_ial", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_dasp_dig", "test_dasp_thd", "test_dasp_nub", "test_dasp_dat", "test_dsdo_redes"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A47")
                self.assertFalse(p["global_required"])

    def test_dasp_proyecto_change_selects_its_own_test_only(self):
        for path in ("src/dasp/proyecto/theory.js", "src/dasp/proyecto/ptd.js", "src/dasp/proyecto/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_dasp_ptd", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_dasp_dig", "test_dasp_thd", "test_dasp_nub", "test_dasp_dat", "test_dasp_ial", "test_dsdo_redes"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A48")
                self.assertFalse(p["global_required"])

    def test_each_dasp_lab_selects_only_its_own_test(self):
        propias = {"digitalizacion": "test_dasp_dig", "habilitadoras": "test_dasp_thd", "nube": "test_dasp_nub", "datos": "test_dasp_dat", "ia": "test_dasp_ial", "proyecto": "test_dasp_ptd"}
        for lab, prueba in propias.items():
            with self.subTest(lab=lab):
                p = self.plan([f"src/dasp/{lab}/lab.json"])
                self.assertEqual({t for t in p["selected_tests"] if t.startswith("test_dasp_")}, {prueba})
                self.assertFalse(p["global_required"])

    def test_dasp_shared_config_and_unknown_paths_are_global(self):
        p = self.plan(["src/dasp/asignatura.json"])
        self.assertTrue(p["global_required"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A43")
        p = self.plan(["src/dasp/lab-nuevo/theory.js"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A20")
        self.assertTrue(p["global_required"])
        # su consulta.json la cubre la regla general de fuentes de consulta (A21), no la de reserva
        p = self.plan(["src/dasp/consulta.json"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A21")
        self.assertFalse(p["global_required"])

    def test_pror_electronica_change_selects_its_own_test_only(self):
        for path in ("src/pror/electronica/theory.js", "src/pror/electronica/elr.js", "src/pror/electronica/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_pror_ele", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A49")
                self.assertFalse(p["global_required"])

    def test_pror_programacion_change_selects_its_own_test_only(self):
        for path in ("src/pror/programacion/theory.js", "src/pror/programacion/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_pror_prg", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_pror_ele", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A51")
                self.assertFalse(p["global_required"])

    def test_pror_automatizacion_change_selects_its_own_test_only(self):
        for path in ("src/pror/automatizacion/theory.js", "src/pror/automatizacion/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_pror_aut", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_pror_ele", "test_pror_prg", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A52")
                self.assertFalse(p["global_required"])

    def test_pror_diseno_change_selects_its_own_test_only(self):
        for path in ("src/pror/diseno/theory.js", "src/pror/diseno/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_pror_d3d", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_pror_ele", "test_pror_prg", "test_pror_aut", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A53")
                self.assertFalse(p["global_required"])

    def test_pror_sostenible_change_selects_its_own_test_only(self):
        for path in ("src/pror/sostenible/theory.js", "src/pror/sostenible/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_pror_sos", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_pror_ele", "test_pror_prg", "test_pror_aut", "test_pror_d3d", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A54")
                self.assertFalse(p["global_required"])

    def test_pror_proyecto_change_selects_its_own_test_only(self):
        for path in ("src/pror/proyecto/theory.js", "src/pror/proyecto/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_pror_pry", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_pror_ele", "test_pror_prg", "test_pror_aut", "test_pror_d3d", "test_pror_sos", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A55")
                self.assertFalse(p["global_required"])

    def test_pror_shared_config_and_unknown_paths_are_global(self):
        p = self.plan(["src/pror/asignatura.json"])
        self.assertTrue(p["global_required"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A50")
        p = self.plan(["src/pror/lab-nuevo/theory.js"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A20")
        self.assertTrue(p["global_required"])
        # su consulta.json la cubre la regla general de fuentes de consulta (A21), no la de reserva
        p = self.plan(["src/pror/consulta.json"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A21")
        self.assertFalse(p["global_required"])

    def test_tecd_electricidad_change_selects_its_own_test_only(self):
        for path in ("src/tecd/electricidad/theory.js", "src/tecd/electricidad/eld.js", "src/tecd/electricidad/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tecd_ele", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_pror_ele", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A56")
                self.assertFalse(p["global_required"])

    def test_tecd_estructuras_change_selects_its_own_test_only(self):
        for path in ("src/tecd/estructuras-mecanismos/theory.js", "src/tecd/estructuras-mecanismos/esm.js", "src/tecd/estructuras-mecanismos/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tecd_est", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_tecd_ele", "test_pror_ele", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A58")
                self.assertFalse(p["global_required"])

    def test_tecd_materiales_change_selects_its_own_test_only(self):
        for path in ("src/tecd/materiales-taller/theory.js", "src/tecd/materiales-taller/mtt.js", "src/tecd/materiales-taller/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tecd_mat", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_tecd_ele", "test_tecd_est", "test_pror_ele", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A59")
                self.assertFalse(p["global_required"])

    def test_tecd_comunicacion_change_selects_its_own_test_only(self):
        for path in ("src/tecd/comunicacion/theory.js", "src/tecd/comunicacion/cdi.js", "src/tecd/comunicacion/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tecd_com", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_tecd_ele", "test_tecd_est", "test_tecd_mat", "test_pror_ele", "test_dasp_dig", "test_dsdo_redes", "test_tei1_cc"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A60")
                self.assertFalse(p["global_required"])

    def test_tecd_programacion_change_selects_its_own_test_only(self):
        for path in ("src/tecd/programacion-robotica/theory.js", "src/tecd/programacion-robotica/prb.js", "src/tecd/programacion-robotica/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tecd_prg", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_tecd_ele", "test_tecd_est", "test_tecd_mat", "test_tecd_com", "test_pror_prg", "test_dasp_dig", "test_dsdo_redes", "test_tei1_prog"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A61")
                self.assertFalse(p["global_required"])

    def test_tecd_entorno_change_selects_its_own_test_only(self):
        for path in ("src/tecd/entorno-digital/theory.js", "src/tecd/entorno-digital/edp.js", "src/tecd/entorno-digital/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tecd_ent", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_tecd_ele", "test_tecd_est", "test_tecd_mat", "test_tecd_com", "test_tecd_prg", "test_dsdo_seguridad", "test_dsdo_dispositivos", "test_dasp_dig"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A62")
                self.assertFalse(p["global_required"])

    def test_tecd_sostenible_change_selects_its_own_test_only(self):
        for path in ("src/tecd/tecnologia-sostenible/theory.js", "src/tecd/tecnologia-sostenible/tso.js", "src/tecd/tecnologia-sostenible/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tecd_sos", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_tecd_ele", "test_tecd_est", "test_tecd_mat", "test_tecd_com", "test_tecd_prg", "test_tecd_ent", "test_pror_sos", "test_tei1_sos", "test_dsdo_ciudadania"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A63")
                self.assertFalse(p["global_required"])

    def test_tecd_proyecto_change_selects_its_own_test_only(self):
        for path in ("src/tecd/proyecto/theory.js", "src/tecd/proyecto/ptc.js", "src/tecd/proyecto/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_tecd_pry", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_tecd_ele", "test_tecd_est", "test_tecd_mat", "test_tecd_com", "test_tecd_prg", "test_tecd_ent", "test_tecd_sos", "test_pror_pry", "test_tei1_proy", "test_dasp_ptd"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A64")
                self.assertFalse(p["global_required"])

    def test_desd_aula_virtual_change_selects_its_own_test_only(self):
        for path in ("src/desd/aula-virtual/theory.js", "src/desd/aula-virtual/auv.js", "src/desd/aula-virtual/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_desd_aul", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_tecd_ent", "test_tecd_com", "test_dsdo_seguridad", "test_dsdo_ciudadania", "test_dasp_dig"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A68")
                self.assertFalse(p["global_required"])

    def test_desd_buscar_change_selects_its_own_test_only(self):
        for path in ("src/desd/buscar-internet/theory.js", "src/desd/buscar-internet/bui.js", "src/desd/buscar-internet/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_desd_bus", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_desd_aul", "test_tecd_pry", "test_tecd_com", "test_dsdo_ciudadania"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A70")
                self.assertFalse(p["global_required"])

    def test_desd_textos_change_selects_its_own_test_only(self):
        for path in ("src/desd/textos-presentaciones/theory.js", "src/desd/textos-presentaciones/txp.js", "src/desd/textos-presentaciones/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_desd_tex", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_desd_aul", "test_desd_bus", "test_tecd_com", "test_dsdo_contenidos"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A71")
                self.assertFalse(p["global_required"])

    def test_desd_imagen_change_selects_its_own_test_only(self):
        for path in ("src/desd/imagen-sonido-video/theory.js", "src/desd/imagen-sonido-video/isv.js", "src/desd/imagen-sonido-video/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_desd_isv", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_desd_aul", "test_desd_bus", "test_desd_tex", "test_tecd_com", "test_dsdo_contenidos"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A72")
                self.assertFalse(p["global_required"])

    def test_desd_programacion_change_selects_its_own_test_only(self):
        for path in ("src/desd/programacion-creativa/theory.js", "src/desd/programacion-creativa/pcr.js", "src/desd/programacion-creativa/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(set(p["selected_tests"]), {"test_desd_prg", "test_aislamiento", "test_build_seguro"})
                for otra in ("test_desd_aul", "test_desd_bus", "test_desd_tex", "test_desd_isv", "test_tecd_prg", "test_pror_prg", "test_dsdo_programacion"):
                    self.assertNotIn(otra, p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A73")
                self.assertFalse(p["global_required"])

    def test_desd_shared_config_and_unknown_paths_are_global(self):
        p = self.plan(["src/desd/asignatura.json"])
        self.assertTrue(p["global_required"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A69")
        p = self.plan(["src/desd/lab-nuevo/theory.js"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A20")
        self.assertTrue(p["global_required"])
        p = self.plan(["src/desd/consulta.json"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A21")
        self.assertFalse(p["global_required"])

    def test_tecd_shared_config_and_unknown_paths_are_global(self):
        p = self.plan(["src/tecd/asignatura.json"])
        self.assertTrue(p["global_required"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A57")
        p = self.plan(["src/tecd/lab-nuevo/theory.js"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A20")
        self.assertTrue(p["global_required"])
        # su consulta.json la cubre la regla general de fuentes de consulta (A21), no la de reserva
        p = self.plan(["src/tecd/consulta.json"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A21")
        self.assertFalse(p["global_required"])

    def test_ti1_mecanismos_change_selects_its_own_test_not_the_cc_one(self):
        for path in ("src/tei1/mecanismos/theory.js", "src/tei1/mecanismos/mec.js", "src/tei1/mecanismos/lab.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(p["status"], "SELECCION_SELECTIVA_PROPUESTA")
                self.assertEqual(set(p["selected_tests"]), {"test_tei1_mec", "test_aislamiento", "test_build_seguro"})
                self.assertNotIn("test_tei1_cc", p["selected_tests"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A25")
                self.assertFalse(p["global_required"])

    def test_ti1_lab_consulta_keeps_shared_contract_and_ti1_coverage(self):
        p = self.plan(["src/tei1/corriente-continua/consulta.json"])
        self.assertEqual(p["path_decisions"][0]["rule"], "A21")
        self.assertEqual(set(p["selected_tests"]), {"test_fuentes_enlaces", "test_nucleo", *self.TI1_TESTS})

    def test_unknown_ti1_route_falls_back_to_global(self):
        for path in ("src/tei1/nuevo-lab/lab.json", "src/tei1/nuevo-lab/theory.js", "src/tei1/otro.json"):
            with self.subTest(path=path):
                p = self.plan([path])
                self.assertEqual(p["status"], "INDETERMINADO")
                self.assertEqual(p["path_decisions"][0]["rule"], "A20")
                self.assertEqual(p["selected_tests"], DATA["global_test_set"])

    def test_ti1_tests_when_modified_select_themselves(self):
        for tid in self.TI1_TESTS:
            with self.subTest(test=tid):
                p = self.plan([f"tools/{tid}.py"])
                self.assertEqual(p["path_decisions"][0]["rule"], "A18")
                self.assertEqual(p["selected_tests"], [tid])
                self.assertEqual(p["status"], "SELECCION_SELECTIVA_PROPUESTA")

    def test_ti1_does_not_widen_f1_f2_or_docs_rules(self):
        # el cambio de TI I no altera la cobertura de otros ámbitos
        self.assertEqual(set(self.plan(["src/tei2/neumatica/teoria.html"])["selected_tests"]),
                         {"test_neumatica", *DATA["bank_contract_tests"]})
        self.assertEqual(set(self.plan(["src/curriculo/clm-d83-2022/ti1.json"])["selected_tests"]),
                         {"test_curriculo", "test_catalogos", "test_fuentes", "test_profesorado", "test_fuentes_enlaces"})
        d = self.plan(["docs/TEI1_AISLAMIENTO.md", "docs/ARQUITECTURA_MODULAR.md"])
        self.assertEqual(d["status"], "NO_APLICA")
        self.assertEqual(d["selected_tests"], [])

    def test_shared_build_files_touched_by_ti1_stay_global(self):
        for path in ("build.py", "tools/search_index.js", "tools/test_all.sh"):
            with self.subTest(path=path):
                self.assertEqual(self.plan([path])["status"], "GLOBAL")
        # .gitignore está clasificado como global (A1) desde la PR #37
        self.assertEqual(self.plan([".gitignore"])["status"], "GLOBAL")

    def test_coverage_check_detects_a_test_missing_from_the_map(self):
        # control negativo de check_suite_coverage con un mapa sin las pruebas de TI I
        d = json.loads(json.dumps(DATA))
        faltantes_esperados = {*self.TI1_TESTS, "test_contexto_navegacion", "test_electronics_model", "test_banco_prog", "test_codigo", "test_banco_arrastrar", "test_guia"}
        d["suite_tests"] = [x for x in d["suite_tests"] if x["id"] not in faltantes_esperados]
        d["global_test_set"] = [x["id"] for x in d["suite_tests"]]
        ok, missing, stale, missing_files = check_suite_coverage(DEFAULT_MAP.parents[2] / "tools" / "test_all.sh", d)
        self.assertFalse(ok)
        self.assertEqual(sorted(missing), sorted(faltantes_esperados))
        self.assertEqual(stale, [])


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



class MotorEvaluacionF2Tests(unittest.TestCase):
    """PR-M3 y PR-M4a: el motor de evaluación de F2 (motor, caso, almacén, calculadora, Mis evaluaciones y plantilla .xlsx) tiene su regla A24, antes de A16."""
    def test_rutas_del_motor_van_a_a24_con_sus_cinco_pruebas(self):
        esperadas = {"test_motor_evaluacion", "test_pesos", "test_fp", "test_fp_web", "test_calculadora", "test_plantilla", "test_plantilla_fp", "test_evaluaciones", "test_modelo_evaluacion", "test_copia", "test_profesorado", "test_dsdo_f2", "test_eso_f2", "test_dasp_f2"}   # DSDO-7: DSDO también usa el motor
        for ruta in ("src/f2/motor/evaluacion.js", "src/f2/motor/caso.js", "src/f2/motor/almacen.js", "src/f2/calculadora.js", "src/f2/calculadora.css",
                     "src/f2/evaluaciones.js", "src/f2/evaluaciones.css", "tools/gen_libro_xlsx.js"):
            with self.subTest(ruta=ruta):
                rule, tests, unknown = match_rule(ruta, DATA)
                self.assertEqual(rule["id"], "A24")
                self.assertFalse(unknown)
                self.assertEqual(set(tests), esperadas)
    def test_profesorado_sigue_en_a16(self):
        rule, tests, unknown = match_rule("src/f2/profesorado.js", DATA)
        self.assertEqual(rule["id"], "A16")
        self.assertEqual(set(tests), {"test_profesorado", "test_dsdo_f2", "test_eso_f2", "test_dasp_f2", "test_modelo_evaluacion"})   # DSDO-7: el mapa curricular de DSDO usa profesorado.js; el de FP, profesorado_fp.json
    def test_catalogo_de_inclusion_en_a24(self):
        """M6-C2: src/f2/inclusion.json alimenta la hoja Inclusión del libro: lo cubren las pruebas del motor F2 (A24), no solo profesorado."""
        rule, tests, unknown = match_rule("src/f2/inclusion.json", DATA)
        self.assertEqual(rule["id"], "A24")
        self.assertIn("test_plantilla", tests)
        self.assertEqual(classify_scope("src/f2/inclusion.json"), "F2")
    def test_generador_python_retirado_sigue_en_a24(self):
        """M6-A2 retiró tools/plantilla_xlsx.py: su baja debe clasificarse en A24 (F2), no como ruta indeterminada."""
        rule, tests, unknown = match_rule("tools/plantilla_xlsx.py", DATA)
        self.assertEqual(rule["id"], "A24")
        self.assertFalse(unknown)
        self.assertEqual(classify_scope("tools/plantilla_xlsx.py"), "F2")
    def test_generador_del_libro_es_ambito_f2(self):
        self.assertEqual(classify_scope("tools/gen_libro_xlsx.js"), "F2")
    def test_otra_herramienta_nueva_sigue_siendo_indeterminada(self):
        rule, tests, unknown = match_rule("tools/plantilla_otra.py", DATA)
        self.assertEqual(rule["id"], "A20")
        self.assertTrue(unknown)


class GruposFase3Tests(unittest.TestCase):
    """CI-OPT-01 fase 3, paso 1: grupos_ci, cobertura, ejecutor por grupo (simulación) y duraciones."""

    def setUp(self):
        import ejecutar_grupo
        self.E = ejecutar_grupo

    def test_real_groups_cover_test_all_exactly(self):
        ok, faltan, sobran, dup = self.E.cobertura()
        self.assertTrue(ok, f"faltan={faltan}; sobran={sobran}; duplicadas={dup}")

    def test_coverage_detects_missing_extra_and_duplicates(self):
        with tempfile.TemporaryDirectory() as tmp:
            script = Path(tmp) / "test_all.sh"
            script.write_text("for t in test_a test_b test_c; do\n  python3 tools/$t.py\ndone\n", encoding="utf-8")
            d = {"grupos_ci": {"G1": ["test_a", "test_x"], "G2": ["test_a"]}}
            ok, faltan, sobran, dup = self.E.cobertura(d, script)
            self.assertFalse(ok)
            self.assertEqual((faltan, sobran, dup), (["test_b", "test_c"], ["test_x"], ["test_a"]))

    def test_executor_dry_run_fails_on_missing_mandatory_test(self):
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "tools").mkdir()
            (Path(tmp) / "tools" / "test_a.py").write_text("", encoding="utf-8")
            d = {"grupos_ci": {"G": ["test_a", "test_falta"]}}
            self.assertEqual(self.E.ejecutar("G", dry_run=True, root=tmp, d=d), 1)
            self.assertEqual(self.E.ejecutar("NO", dry_run=True, root=tmp, d=d), 2)
            d2 = {"grupos_ci": {"G": ["test_a"]}}
            self.assertEqual(self.E.ejecutar("G", dry_run=True, root=tmp, d=d2), 0)

    def test_node_tests_use_node(self):
        self.assertEqual(self.E.comando("test_pau_v2"), ["node", "tools/test_pau_v2.mjs"])
        self.assertEqual(self.E.comando("test_pesos"), ["python3", "tools/test_pesos.py"])

    def test_durations_from_timestamped_log(self):
        log = "\n".join(["10.0 + echo === test_a", "10.0 + python3 tools/test_a.py", "ok",
                          "25.5 + python3 tools/test_b.py", "40.0 + node tools/test_pau_v2.mjs",
                          "41.0 RESUMEN: PASS=3 FAIL=0 OMITIDAS=0"])
        d = {"grupos_ci": {"G": ["test_a", "test_b"], "H": ["test_pau_v2", "test_sin"]}}
        r = self.E.duraciones(log, d)
        self.assertEqual(r["por_prueba"], {"test_a": 15.5, "test_b": 14.5, "test_pau_v2": 1.0})
        self.assertEqual(r["por_grupo"]["G"], {"segundos": 30.0, "sin_medir": []})
        self.assertEqual(r["por_grupo"]["H"], {"segundos": 1.0, "sin_medir": ["test_sin"]})
        self.assertEqual(self.E.duraciones("", d)["total_medido"], 0)

    def test_executor_writes_per_test_result(self):
        with tempfile.TemporaryDirectory() as tmp:
            t = Path(tmp)
            (t / "tools").mkdir()
            (t / "build.py").write_text("", encoding="utf-8")
            (t / "tools" / "gen_claves_pau.py").write_text("", encoding="utf-8")
            (t / "tools" / "test_a.py").write_text("", encoding="utf-8")
            (t / "tools" / "test_b.py").write_text("raise SystemExit(1)", encoding="utf-8")
            d = {"grupos_ci": {"G": ["test_a", "test_b", "test_falta"]}}
            out = t / "r.json"
            self.assertEqual(self.E.ejecutar("G", root=tmp, d=d, resultado=out), 1)
            r = json.loads(out.read_text(encoding="utf-8"))
            self.assertEqual(r["grupo"], "G")
            self.assertEqual(r["prerrequisitos"], "PASS")
            self.assertEqual(r["pruebas"], {"test_a": "PASS", "test_b": "FAIL", "test_falta": "FAIL"})
            self.assertEqual(set(r["segundos"]), {"test_a", "test_b"})

    def test_executor_prerequisite_failure_runs_nothing(self):
        with tempfile.TemporaryDirectory() as tmp:
            t = Path(tmp)
            (t / "tools").mkdir()
            (t / "build.py").write_text("raise SystemExit(1)", encoding="utf-8")
            (t / "tools" / "test_a.py").write_text("", encoding="utf-8")
            d = {"grupos_ci": {"G": ["test_a"]}}
            out = t / "r.json"
            self.assertEqual(self.E.ejecutar("G", root=tmp, d=d, resultado=out), 1)
            r = json.loads(out.read_text(encoding="utf-8"))
            self.assertEqual((r["prerrequisitos"], r["pruebas"]), ("FAIL", {"test_a": "NO_EJECUTADA"}))

    def test_gate_requires_every_group_and_every_test_pass(self):
        d = {"grupos_ci": {"G1": ["test_a", "test_b"], "G2": ["test_c"]}}
        ok_g1 = {"grupo": "G1", "prerrequisitos": "PASS", "pruebas": {"test_a": "PASS", "test_b": "PASS"}}
        ok_g2 = {"grupo": "G2", "prerrequisitos": "PASS", "pruebas": {"test_c": "PASS"}}
        self.assertEqual(self.E.puerta({"G1": ok_g1, "G2": ok_g2}, d), (True, []))
        ok, problemas = self.E.puerta({"G1": ok_g1}, d)
        self.assertFalse(ok); self.assertIn("G2", problemas[0])
        mal = {"grupo": "G1", "prerrequisitos": "PASS", "pruebas": {"test_a": "PASS"}}
        ok, problemas = self.E.puerta({"G1": mal, "G2": ok_g2}, d)
        self.assertFalse(ok); self.assertEqual(problemas, ["G1: test_b = AUSENTE"])
        nada = {"grupo": "G2", "prerrequisitos": "FAIL", "pruebas": {"test_c": "NO_EJECUTADA"}}
        ok, problemas = self.E.puerta({"G1": ok_g1, "G2": nada}, d)
        self.assertFalse(ok); self.assertEqual(len(problemas), 2)
        extra = {"grupo": "GX", "prerrequisitos": "PASS", "pruebas": {}}
        self.assertFalse(self.E.puerta({"G1": ok_g1, "G2": ok_g2, "GX": extra}, d)[0])

    def test_gate_summary_and_output(self):
        import io, contextlib
        with tempfile.TemporaryDirectory() as tmp:
            for g, tests in DATA["grupos_ci"].items():
                (Path(tmp) / g).mkdir()
                (Path(tmp) / g / "r.json").write_text(json.dumps({
                    "grupo": g, "prerrequisitos": "PASS", "pruebas": {t: "PASS" for t in tests},
                    "segundos": {t: 1.0 for t in tests}}), encoding="utf-8")
            out = Path(tmp) / "puerta.json"
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                self.assertEqual(self.E.main(["--puerta", tmp, "--output", str(out)]), 0)
            j = json.loads(out.read_text(encoding="utf-8"))
            self.assertEqual((j["puerta"], j["problemas"]), ("PASS", []))
            self.assertEqual(sorted(j["grupos"]), sorted(DATA["grupos_ci"]))
            self.assertIn("| L1 | 4 / 4 | 4.0 |", buf.getvalue())

    def test_gate_reads_results_from_nested_artifact_folders(self):
        with tempfile.TemporaryDirectory() as tmp:
            for g in ("G1", "G2"):
                (Path(tmp) / f"ci-opt-01-grupo-{g}").mkdir()
                (Path(tmp) / f"ci-opt-01-grupo-{g}" / "resultado.json").write_text(
                    json.dumps({"grupo": g, "prerrequisitos": "PASS", "pruebas": {}}), encoding="utf-8")
            (Path(tmp) / "otro.json").write_text("[1, 2]", encoding="utf-8")
            self.assertEqual(sorted(self.E.leer_resultados(tmp)), ["G1", "G2"])
            self.assertEqual(self.E.leer_resultados(Path(tmp) / "no-existe"), {})

    def test_equivalence_same_pass_fail_per_test(self):
        d = {"grupos_ci": {"G1": ["test_a", "test_b"], "G2": ["test_c"]}}
        res = {"G1": {"grupo": "G1", "pruebas": {"test_a": "PASS", "test_b": "FAIL"}},
               "G2": {"grupo": "G2", "pruebas": {"test_c": "PASS"}}}
        plan = {"actual_execution": {"suite_status": "FAIL",
                                     "test_results": {"test_a": "PASS", "test_b": "FAIL", "test_c": "PASS"}}}
        ok, filas = self.E.equivalencia(res, plan, d)
        self.assertTrue(ok); self.assertEqual(len(filas), 3)
        plan["actual_execution"]["test_results"]["test_c"] = "FAIL"
        ok, filas = self.E.equivalencia(res, plan, d)
        self.assertFalse(ok); self.assertEqual([f["prueba"] for f in filas if not f["igual"]], ["test_c"])
        ok, filas = self.E.equivalencia(res, {}, d)
        self.assertFalse(ok); self.assertTrue(all(f["secuencial"] == "SIN_DATO" for f in filas))
        indet = {"actual_execution": {"test_results": {"test_a": "INDETERMINADO", "test_b": "FAIL", "test_c": "PASS"}}}
        res["G1"]["pruebas"]["test_a"] = "INDETERMINADO"
        self.assertFalse(self.E.equivalencia(res, indet, d)[0])
        md = self.E.resumen_equivalencia_md(False, filas, "SIN_INFORME")
        self.assertIn("NO EQUIVALENTE", md)

    def test_composite_action_is_global_infrastructure(self):
        p = build_plan([".github/actions/preparar-pruebas/action.yml"], {"status": "DETERMINADO", "reason": "fixture"}, DATA)
        self.assertEqual(p["status"], "GLOBAL")
        self.assertEqual(p["path_decisions"][0]["rule"], "A1")

    def test_groups_json_matches_map(self):
        import io, contextlib
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            self.assertEqual(self.E.main(["--grupos-json"]), 0)
        self.assertEqual(json.loads(buf.getvalue()), list(DATA["grupos_ci"]))

if __name__ == "__main__":
    unittest.main(verbosity=2)
