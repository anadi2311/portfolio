import { LessonFigure } from "./LessonFigure";

/** Airflow home DAGs list — one lab DAG, schedule, pause switch, run strip. */
export function DataAirflowDagsListFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/data/airflow-dags-list.png"
      alt="Airflow DAGs list showing portfolio_dbt_hourly paused with schedule 0 * * * * and two successful runs"
      caption="Airflow home (http://localhost:8088). One DAG: portfolio_dbt_hourly · tags dbt / lab / portfolio-data · schedule 0 * * * * (hourly) · pause switch on the left · green strip = recent successful runs."
      width={1024}
      height={288}
    />
  );
}

/** Airflow DAG details — task grid after Unpause → Trigger. */
export function DataAirflowDagDetailsFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/data/airflow-dag-details.png"
      alt="Airflow portfolio_dbt_hourly details with four green BashOperator tasks across two successful runs"
      caption="DAG details after Unpause → Trigger. Four BashOperator tasks in order: ping_clickhouse → check_debezium_connector → dbt_run → dbt_test. Two columns of green = two full successes (~7s each)."
      width={1024}
      height={513}
    />
  );
}

/** Superset author dashboard on marts.fct_lesson_engagement. */
export function DataSupersetDashboardFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/data/superset-author-engagement.png"
      alt="Superset dashboard Author lesson engagement with finish rate and starts vs finishes bar charts by lesson"
      caption="Superset dashboard Author lesson engagement (http://localhost:8089). Top: finish_rate by lesson (only data-and-databases is 1.0). Bottom: SUM(starts) vs SUM(finishes) — three lessons started with zero finishes. Source: marts.fct_lesson_engagement."
      width={1024}
      height={513}
    />
  );
}
