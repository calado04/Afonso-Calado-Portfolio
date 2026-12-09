import { getT } from "@/lib/i18n/server";
// Converted from the Talpeye prototype markup.
import Carousel from "@/components/ui/Carousel";
import ForecastChart from "@/components/ui/ForecastChart";
import Phone3D from "@/components/ui/Phone3D";
import { MARK_PATH, MARK_VIEWBOX } from "@/lib/brand";
export default function Loop() {
  const t = getT();
  return (
    <>
      <section id="loop" className="band loopband">
        <div className="aurora" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="wrap">
          <div className="sec">
            <b>{t("Platform")}</b>
            <span>{t("Inside the product")}</span>
          </div>
          <div className="shead">
            <h2>{t("Inside the platform")}</h2>
            <p>
              {t(
                "One system from the first report to the finished repair. Most tools stop at the alert; Talpeye carries it to a planned, approved and closed job, and learns from every close-out.",
              )}
            </p>
          </div>
          <Carousel
            steps={[t("Report"), t("Predict"), t("Plan"), t("Execute")]}
          >
            <article className="slide" id="slide-0" role="tabpanel">
              <div className="slide-txt">
                <h3>{t("Report")}</h3>
                <p>
                  {t(
                    "A technician describes the fault in plain words, by phone, desk or WhatsApp. Olly, the Talpeye maintenance agent, turns it into a structured work order with the asset, the likely cause, the part and the window, and holds it for approval.",
                  )}
                </p>
                <ul>
                  <li>
                    {t("Plain-language report in, complete work order out")}
                  </li>
                  <li>
                    {t(
                      "Troubleshoots step by step from your manuals and repair history",
                    )}
                  </li>
                  <li>
                    {t("Nothing is scheduled until a named person approves")}
                  </li>
                  <li>{t("Reminders, alerts and dashboards on request")}</li>
                </ul>
              </div>
              <div className="slide-vis olly-vis">
                <Phone3D>
                  <div className="phone">
                    <header>
                      <i>
                        <svg
                          className="mk"
                          width="20"
                          height="17"
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 535.93 460.32"
                        >
                          {" "}
                          <path
                            fill="#2D5BFF"
                            d="M450.52,460.32c-2.62,0-5.08-1.02-6.93-2.87l-81.97-81.97c-8.05-8.05-21.45-13.05-34.96-13.05-5.96,0-11.62,1.01-16.38,2.93-13.45,5.42-27.68,8.17-42.3,8.17s-28.85-2.75-42.3-8.17c-5.83-2.35-11.94-3.54-18.16-3.54-12.59,0-24.38,4.85-33.19,13.66l-81.97,81.97c-1.85,1.85-4.31,2.87-6.93,2.87s-5.08-1.02-6.93-2.87c-3.82-3.82-3.82-10.04,0-13.86l97.38-97.38c4.89-4.89,5.49-12.69,1.41-18.15l-.16-.21c-2.71-3.64-6.95-5.79-11.37-5.79-1.83,0-3.62.36-5.31,1.06l-127.22,52.69c-1.2.5-2.46.75-3.75.75-3.98,0-7.53-2.38-9.06-6.05-2.07-4.99.31-10.74,5.3-12.81l124.71-51.65c6.14-2.55,9.9-10.05,8.21-16.39-.13-.47-.25-.94-.37-1.42-1.56-6.16-7.13-10.47-13.54-10.47H9.8c-5.4,0-9.8-4.4-9.8-9.8s4.4-9.8,9.8-9.8h132.19c7.07,0,13.05-5.33,13.91-12.39.09-.72.18-1.45.28-2.17.86-6.31-2.61-12.41-8.42-14.82l-122.06-50.56c-2.42-1-4.3-2.89-5.3-5.3-1-2.42-1-5.08,0-7.5,1.52-3.68,5.08-6.05,9.06-6.05,1.29,0,2.55.25,3.75.75l119.3,49.42c1.7.71,3.49,1.06,5.32,1.06,4.99,0,9.67-2.71,12.21-7.08.56-.96,1.13-1.92,1.72-2.86,3.39-5.46,2.53-12.5-2.09-17.13l-91.18-91.18c-3.82-3.82-3.82-10.04,0-13.86,1.85-1.85,4.31-2.87,6.93-2.87s5.08,1.02,6.93,2.87l89.73,89.73c2.64,2.64,6.15,4.09,9.89,4.09,3.05,0,5.95-.97,8.4-2.79,1.12-.84,2.28-1.67,3.44-2.47,5.3-3.65,7.32-10.7,4.81-16.76l-48.5-117.09c-2.07-4.99.31-10.74,5.3-12.8,1.2-.5,2.46-.75,3.75-.75,3.98,0,7.53,2.38,9.06,6.05l48.07,116.05c2.18,5.25,7.24,8.65,12.9,8.65,1.05,0,2.11-.12,3.14-.36,1.53-.35,3.09-.68,4.63-.97,6.5-1.22,11.21-6.99,11.21-13.72V9.8c0-5.4,4.4-9.8,9.8-9.8s9.8,4.4,9.8,9.8v125.55c0,6.73,4.71,12.5,11.21,13.72,1.54.29,3.1.61,4.63.97,1.03.24,2.09.36,3.14.36,5.66,0,10.72-3.39,12.9-8.65l48.07-116.05c1.52-3.68,5.08-6.05,9.06-6.05,1.29,0,2.55.25,3.75.75,4.99,2.07,7.37,7.81,5.3,12.81l-48.5,117.09c-2.51,6.06-.49,13.11,4.81,16.76,1.16.8,2.32,1.63,3.44,2.47,2.45,1.83,5.36,2.79,8.4,2.79,3.74,0,7.25-1.45,9.88-4.09l89.73-89.73c1.85-1.85,4.31-2.87,6.93-2.87s5.08,1.02,6.93,2.87c1.85,1.85,2.87,4.31,2.87,6.93s-1.02,5.08-2.87,6.93l-91.18,91.18c-4.62,4.62-5.48,11.67-2.09,17.13.59.94,1.16,1.9,1.72,2.86,2.54,4.37,7.22,7.08,12.21,7.08,1.83,0,3.61-.36,5.32-1.06l119.3-49.42c1.2-.5,2.46-.75,3.75-.75,3.98,0,7.53,2.38,9.06,6.05,1,2.42,1,5.08,0,7.5-1,2.42-2.89,4.3-5.3,5.3l-121.85,50.47c-5.95,2.46-9.45,8.57-8.51,14.86.11.76.22,1.52.32,2.29.92,7.03,6.9,12.32,13.9,12.32h132.04c5.4,0,9.8,4.4,9.8,9.8s-4.4,9.8-9.8,9.8h-134.9c-6.41,0-11.98,4.31-13.54,10.48-.12.47-.24.94-.37,1.41-1.7,6.34,2.06,13.84,8.21,16.39l124.95,51.76c4.86,2.01,7.17,7.6,5.16,12.46l-.21.5c-1.48,3.57-4.94,5.88-8.81,5.88-1.25,0-2.48-.24-3.64-.73l-127.46-52.8c-1.7-.7-3.49-1.06-5.31-1.06-4.43,0-8.67,2.15-11.34,5.74l-.18.24c-4.1,5.48-3.5,13.29,1.39,18.17l97.38,97.38c3.82,3.82,3.82,10.04,0,13.86-1.85,1.85-4.31,2.87-6.93,2.87ZM267.97,205.45c-32.16,0-58.32,26.16-58.32,58.32s26.16,58.32,58.32,58.32,58.32-26.16,58.32-58.32-26.16-58.32-58.32-58.32Z"
                          />{" "}
                        </svg>
                      </i>
                      <div>
                        <b>{t("Olly")}</b>
                        <span>{t("On WhatsApp")}</span>
                      </div>
                    </header>
                    <div className="msgs">
                      <div className="msg me">
                        {t("Ironer 2 is grinding on the output side")}
                        <small>06:41</small>
                      </div>
                      <div className="msg">
                        {t(
                          "S-31 has been on watch since Sunday. Check the output-shaft bearing first: is the housing above 70 °C?",
                        )}
                        <small>06:41</small>
                      </div>
                      <div className="msg me">
                        {t("Yes, hot to the touch")}
                        <small>06:44</small>
                      </div>
                      <div className="msg">
                        {t(
                          "Bearing is the likely cause. I drafted the work order for Monday's stop.",
                        )}
                        <div className="wo">
                          <b>{t("WO-0453, replace output-shaft bearing")}</b>
                          <span>{t("Ironer 2, Mon 23 06:00")}</span>
                          <span className="done">
                            {t("Waiting for Marta's approval")}
                          </span>
                        </div>
                        <small>06:44</small>
                      </div>
                    </div>
                  </div>
                </Phone3D>
                <div
                  className="olly-side"
                  role="list"
                  aria-label={t("Notifications")}
                >
                  {[
                    {
                      k: "alert",
                      time: t("now"),
                      title: t("Pump P4 moved to act"),
                      body: t("Sent to Marta, Rui and the plant director"),
                    },
                    {
                      k: "remind",
                      time: t("2m ago"),
                      title: t("Night shift: Dryer 3 lubrication at 06:00"),
                      body: t("Reminder sent to 4 technicians, by WhatsApp"),
                    },
                    {
                      k: "dash",
                      time: t("9m ago"),
                      title: t("Downtime by line, this month"),
                      body: t("Your dashboard is ready"),
                    },
                  ].map((n) => (
                    <div className={`ntf ntf-${n.k}`} role="listitem" key={n.k}>
                      <span className="ntf-ico" aria-hidden="true">
                        <svg viewBox={MARK_VIEWBOX}>
                          <path d={MARK_PATH} />
                        </svg>
                      </span>
                      <div className="ntf-txt">
                        <div className="ntf-head">
                          <span>
                            {n.k === "alert" ? t("Talpeye alert") : "Talpeye"}
                          </span>
                          <time>{n.time}</time>
                        </div>
                        <b>{n.title}</b>
                        <p>{n.body}</p>
                        {n.k === "dash" && (
                          <svg
                            className="ntf-chart"
                            viewBox="0 0 200 44"
                            aria-hidden="true"
                          >
                            <rect x="8" y="20" width="26" height="22" rx="3" />
                            <rect x="46" y="4" width="26" height="38" rx="3" />
                            <rect x="84" y="26" width="26" height="16" rx="3" />
                            <rect
                              x="122"
                              y="12"
                              width="26"
                              height="30"
                              rx="3"
                            />
                            <rect
                              x="160"
                              y="30"
                              width="26"
                              height="12"
                              rx="3"
                            />
                          </svg>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
            <article className="slide" id="slide-1" role="tabpanel">
              <div className="slide-txt">
                <h3>{t("Predict")}</h3>
                <p>
                  {t(
                    "A zero-shot model reads each machine against its own normal, from our sensors, your SCADA, PLC or historian, the repair history and operator notes. It names the likely fault, how long you have, and the evidence behind it.",
                  )}
                </p>
                <ul>
                  <li>{t("No failure history from your plant needed")}</li>
                  <li>{t("A lead-time window, not just an alarm")}</li>
                  <li>{t("Every signal behind the warning shown")}</li>
                </ul>
              </div>
              <div className="slide-vis">
                <div className="ui">
                  <header>
                    {t("Forecast")}{" "}
                    <span className="cnt">
                      {t("Compressor C-1, metro-train air unit, Line C")}
                    </span>
                    <span
                      className="r"
                      style={{
                        color: "#6B5700",
                        background: "#FFF6CC",
                        padding: "2px 8px",
                        borderRadius: "999px",
                      }}
                    >
                      {t("Risk rising")}
                    </span>
                  </header>
                  <div
                    style={{
                      padding: "14px 16px 4px",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "16px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <span className="label">{t("Oil temperature now")}</span>
                      <div
                        style={{ fontSize: "2rem", letterSpacing: "-.04em" }}
                        className="num"
                      >
                        {t("78 °C")}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span className="label">{t("In 7 days")}</span>
                      <div
                        style={{
                          fontSize: "2rem",
                          letterSpacing: "-.04em",
                          color: "var(--electric)",
                        }}
                        className="num"
                      >
                        {t("77 to 89 °C")}
                      </div>
                    </div>
                  </div>
                  <ForecastChart />
                </div>
                <div className="ui">
                  <header>
                    {t("Why Talpeye thinks so")}{" "}
                    <span className="r">
                      {t("Oil leak likely in about 10 days")}
                    </span>
                  </header>
                  <div className="row">
                    <div>
                      <b>{t("Oil temperature up 20 °C in a fortnight")}</b>
                      <span>{t("S-12, left its normal band on Mon 4")}</span>
                    </div>
                    <span>{t("78 °C")}</span>
                  </div>
                  <div className="row">
                    <div>
                      <b>{t("Motor current 9% higher")}</b>
                      <span>{t("S-14, 14-day rise")}</span>
                    </div>
                    <span>+9%</span>
                  </div>
                  <div className="row">
                    <div>
                      <b>{t("Air pressure 0.4 bar lower")}</b>
                      <span>{t("Slow decay at the receiver, 14 days")}</span>
                    </div>
                    <span>{t("−0.4 bar")}</span>
                  </div>
                  <div className="row">
                    <div>
                      <b>{t("Same pattern as WO-1877")}</b>
                      <span>
                        {t(
                          "Seal kit replaced on Tue 3 Feb, leak at the cooler hose",
                        )}
                      </span>
                    </div>
                    <span>{t("History")}</span>
                  </div>
                </div>
              </div>
            </article>
            <article className="slide" id="slide-2" role="tabpanel">
              <div className="slide-txt">
                <h3>{t("Plan")}</h3>
                <p>
                  {t(
                    "Talpeye weighs spare-parts stock, technician skills, shifts and production windows in one solve, and proposes the earliest slot that costs no output. When something slips, the plan updates itself.",
                  )}
                </p>
                <ul>
                  <li>
                    {t("Parts, skills, shifts and downtime windows together")}
                  </li>
                  <li>{t("Alternatives ranked by lost output and cost")}</li>
                  <li>{t("Your team approves, moves or holds every job")}</li>
                </ul>
              </div>
              <div className="slide-vis">
                <div className="ui">
                  <header>
                    {t("Work orders")}{" "}
                    <span className="cnt">{t("week of 4 May")}</span>
                    <span className="r">
                      {t("Planner placed work at 07:02")}
                    </span>
                  </header>
                  <div className="week">
                    <div>
                      <b>{t("Mon 4")}</b>
                      <span className="job">
                        <strong>{t("07:00 Coupling")}</strong>
                        {t("Pump A-2")}
                      </span>
                    </div>
                    <div>
                      <b>{t("Tue 5")}</b>
                      <span className="job">
                        <strong>{t("09:00 Seal")}</strong>
                        {t("Mixer M-1")}
                      </span>
                    </div>
                    <div>
                      <b>{t("Wed 6")}</b>
                      <span className="job">
                        <strong>{t("07:00 Belt")}</strong>
                        {t("Conveyor A-1")}
                      </span>
                    </div>
                    <div>
                      <b>{t("Thu 7")}</b>
                      <span className="job">
                        <strong>{t("13:00 Vibration check")}</strong>
                        {t("Compressor C-1")}
                      </span>
                    </div>
                    <div>
                      <b className="today">{t("Fri 8")}</b>
                      <span className="job stop">
                        {t("Line C stopped 14:00 to 16:00")}
                      </span>
                      <span className="job lit">
                        <strong>{t("14:00 Seal kit")}</strong>
                        {t("Compressor C-1, WO-2041")}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="ui checks">
                  <header>
                    {t("Planner")} <span className="cnt">{t("WO-2041")}</span>
                    <span className="r" style={{ color: "var(--electric)" }}>
                      {t("Proposed")}
                    </span>
                  </header>
                  <div className="row">
                    <i className="ck">
                      <svg width="10" height="10" viewBox="0 0 10 10">
                        <path
                          d="M2 5.2 4.2 7.4 8 3"
                          fill="none"
                          stroke="#1F9D57"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </i>
                    <span>{t("Part")}</span>
                    <span>
                      {t("Air-circuit seal kit")}
                      <small>{t("2 in stock at the depot")}</small>
                    </span>
                  </div>
                  <div className="row">
                    <i className="ck">
                      <svg width="10" height="10" viewBox="0 0 10 10">
                        <path
                          d="M2 5.2 4.2 7.4 8 3"
                          fill="none"
                          stroke="#1F9D57"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </i>
                    <span>{t("Technician")}</span>
                    <span>
                      {t("Rui Costa")}
                      <small>
                        {t("Pneumatics, certified, on shift Friday")}
                      </small>
                    </span>
                  </div>
                  <div className="row">
                    <i className="ck">
                      <svg width="10" height="10" viewBox="0 0 10 10">
                        <path
                          d="M2 5.2 4.2 7.4 8 3"
                          fill="none"
                          stroke="#1F9D57"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </i>
                    <span>{t("Production")}</span>
                    <span>
                      {t("Line C idle 14:00 to 16:00")}
                      <small>{t("No lost output")}</small>
                    </span>
                  </div>
                  <div className="row">
                    <i className="ck">
                      <svg width="10" height="10" viewBox="0 0 10 10">
                        <path
                          d="M2 5.2 4.2 7.4 8 3"
                          fill="none"
                          stroke="#1F9D57"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </i>
                    <span>{t("Downtime")}</span>
                    <span>
                      {t("2 h planned")}
                      <small>
                        {t("Against about 9 h if it fails in service")}
                      </small>
                    </span>
                  </div>
                  <div className="row">
                    <i />
                    <span>{t("Windows")}</span>
                    <span>
                      {t("Fri 14:00 to 16:00, no lost output")}
                      <small>
                        {t("Next best: Sat 08:00 to 10:00, overtime rate")}
                      </small>
                    </span>
                  </div>
                  <footer>
                    <span className="btn primary">
                      {t("Approve and schedule")}
                    </span>
                  </footer>
                </div>
              </div>
            </article>
            <article className="slide" id="slide-3" role="tabpanel">
              <div className="slide-txt">
                <h3>{t("Execute")}</h3>
                <p>
                  {t(
                    "Run the approved job in Talpeye, or push it to the CMMS or EAM your team already uses. The part, the window and the reasons travel with it, and the close-out comes back.",
                  )}
                </p>
                <ul>
                  <li>{t("Work orders in Talpeye or in your CMMS")}</li>
                  <li>{t("SAP PM, IBM Maximo, Infor EAM and more")}</li>
                  <li>{t("Every close-out sharpens the next warning")}</li>
                </ul>
              </div>
              <div className="slide-vis">
                <div className="ui">
                  <header>
                    {t("WO-2041")}{" "}
                    <span className="cnt">{t("Approved by Marta")}</span>
                    <span className="r" style={{ color: "var(--ok)" }}>
                      {t("Fri 14:00")}
                    </span>
                  </header>
                  <div className="row">
                    <div>
                      <b>{t("Replace the air-circuit seal kit")}</b>
                      <span>
                        {t("Compressor C-1, Rui Costa, seal kit reserved")}
                      </span>
                    </div>
                    <span>{t("2 h")}</span>
                  </div>
                </div>
                <div className="dest">
                  <div className="dest-c on">
                    <span className="label">{t("Run it in Talpeye")}</span>
                    <b>{t("On the technician's phone")}</b>
                    <ul>
                      <li>
                        <svg width="10" height="10" viewBox="0 0 10 10">
                          <path
                            d="M2 5.2 4.2 7.4 8 3"
                            fill="none"
                            stroke="#1F9D57"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                        {t("Steps and torque values")}
                      </li>
                      <li>
                        <svg width="10" height="10" viewBox="0 0 10 10">
                          <path
                            d="M2 5.2 4.2 7.4 8 3"
                            fill="none"
                            stroke="#1F9D57"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                        {t("Photos and close-out")}
                      </li>
                      <li>
                        <svg width="10" height="10" viewBox="0 0 10 10">
                          <path
                            d="M2 5.2 4.2 7.4 8 3"
                            fill="none"
                            stroke="#1F9D57"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                        {t("Back into the model")}
                      </li>
                    </ul>
                  </div>
                  <div className="dest-arrow" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="dest-c">
                    <span className="label">{t("Or push to your CMMS")}</span>
                    <b>{t("SAP PM order 4500871")}</b>
                    <ul>
                      <li>
                        <svg width="10" height="10" viewBox="0 0 10 10">
                          <path
                            d="M2 5.2 4.2 7.4 8 3"
                            fill="none"
                            stroke="#1F9D57"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                        {t("Synced at 14:02")}
                      </li>
                      <li>
                        <svg width="10" height="10" viewBox="0 0 10 10">
                          <path
                            d="M2 5.2 4.2 7.4 8 3"
                            fill="none"
                            stroke="#1F9D57"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                        {t("Parts and window attached")}
                      </li>
                      <li>
                        <svg width="10" height="10" viewBox="0 0 10 10">
                          <path
                            d="M2 5.2 4.2 7.4 8 3"
                            fill="none"
                            stroke="#1F9D57"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                        {t("Status flows back")}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          </Carousel>
        </div>
      </section>
    </>
  );
}
