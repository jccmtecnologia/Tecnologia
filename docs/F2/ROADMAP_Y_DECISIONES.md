# F2/C2 — Roadmap y decisiones

**Estado:** propuesta para deliberación; no autoriza implementación.

## Fases propuestas
- **F2.1 — Catálogo:** primera incorporación realizada: TIN2 existente más cinco catálogos nuevos (DESD, DSDO, PROR, TECD y DASP). Los cinco nuevos permanecen en `borrador`; el siguiente trabajo es completar la conformidad docente y mantener la trazabilidad normativa. El inventario general de FP sigue siendo parcial.
- **F2.2 — Método C2:** definir un caso de uso y diseñar el método propio separado del currículo oficial.
- **F2.3 — Consulta docente:** ya existe como página estática; no duplicar ni convertir implícitamente en motor de evaluación.
- **F2.4 — Intercambio:** importación/exportación CSV con versión, validación y errores explícitos.
- **F2.5 — Configuración:** selección docente de criterios e instrumentos, tras validar el caso de uso.
- **F2.6 — Integración opcional:** solo si un piloto justifica un contrato F1/C2 verificable.

## Decisiones y límites
- Normativa oficial JCCM vigente como fuente curricular, dentro del marco estatal.
- Los Excel son ejemplos funcionales, no fuentes curriculares ni plantillas a replicar.
- Catálogos independientes por materia y etapa; Desarrollo Digital ESO y Bachillerato no se mezclan.
- FP requiere inventario y fuentes específicas; no se considera excluida. DASP ya dispone de catálogo para el módulo 1665 de Mecatrónica Industrial, sin que ello equivalga a inventario completo de FP.
- Sin gestión académica, calificaciones oficiales ni repositorio central de datos personales.
- No introducir motor general, API universal de evidencias ni persistencia amplia sin caso de uso.
- Motor de evaluación bidireccional (directo, inverso y recalculo dinámico): capacidad futura aprobada en `docs/EDUCAPP-ROADMAP.md`, con caso de uso y reglas en [MOTOR_BIDIRECCIONAL.md](MOTOR_BIDIRECCIONAL.md) (borrador). Su módulo F2 tendrá persistencia local propia (espacio de nombres `educapp.f2.motor.`), excepción acotada a ese módulo. Queda fuera de F2.1-F2.3; cada PR de su plan requiere autorización propia.

Cada fase debe declarar alcance, exclusiones, dependencias, aceptación y pruebas proporcionales.
