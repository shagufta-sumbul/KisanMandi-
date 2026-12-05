import React from "react";
import {
  BEACHHEAD_CLUSTERS,
  GTM_CHANNELS,
  REVENUE_STREAMS,
  RISK_MITIGATIONS,
  ROADMAP_PHASES,
  VALUE_PROP_FARMER,
} from "../data/businessModelData";

export const BusinessModelView: React.FC = () => {
  return (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-[#155E3A] to-[#0E3F27] text-white rounded-2xl p-6 sm:p-8">
        <div className="text-xs font-semibold text-[#FCD34D]">
          Bihar AgriTech Business Strategy · Farmer-First, B2B-Monetized
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-2 max-w-2xl text-balance">
          KisanMandi AI Sustainable Business Model
        </h2>
        <p className="text-sm sm:text-base text-white/90 mt-2.5 max-w-3xl leading-relaxed">
          Smallholder farmers in Bihar operate on thin cash margins and patchy internet. KisanMandi AI keeps the core pricing, net-profit, and offline advisory tool 100% free for farmers while monetizing aggregate demand through FPOs, verified buyers, cold storages, and institutional partners.
        </p>
      </section>

      <section className="bg-white border border-[#E2E6DF] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[#111C17]">
            01. Value Proposition Canvas (Farmer vs. B2B Ecosystem)
          </h3>
          <p className="text-sm text-[#526058] mt-0.5">
            Direct harvest transparency for smallholders creates structured supply data for institutional buyers.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E6DF] text-xs font-semibold text-[#526058]">
                <th className="py-3 pr-4 w-40">Dimension</th>
                <th className="py-3 px-4">Smallholder Farmer (Free Core)</th>
                <th className="py-3 pl-4">FPOs, Buyers & Storage Partners (Paying)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {VALUE_PROP_FARMER.map((row) => (
                <tr key={row.dimension}>
                  <td className="py-3.5 pr-4 font-bold text-[#111C17] align-top">
                    {row.dimension}
                  </td>
                  <td className="py-3.5 px-4 text-[#2D3B34] align-top leading-relaxed">
                    {row.farmer}
                  </td>
                  <td className="py-3.5 pl-4 text-[#2D3B34] align-top leading-relaxed">
                    {row.ecosystem}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-[#E2E6DF] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[#111C17]">
            02. Customer Segments & Bihar Beachhead Strategy
          </h3>
          <p className="text-sm text-[#526058] mt-0.5">
            Start where price volatility and lot value justify daily farmer adoption without paid farmer acquisition.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BEACHHEAD_CLUSTERS.map((item) => (
            <div
              key={item.cluster}
              className="bg-[#F8FAF6] border border-[#E2E6DF] rounded-xl p-4 space-y-2"
            >
              <div className="text-xs font-semibold text-[#143D2B]">
                {item.districts}
              </div>
              <h4 className="text-base font-bold text-[#111C17]">{item.cluster}</h4>
              <p className="text-sm text-[#2D3B34] leading-relaxed">{item.whyFirst}</p>
              <div className="text-xs text-[#526058] pt-1">
                Paying ecosystem: {item.primaryBuyer}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-[#E2E6DF] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[#111C17]">
            03. Farmer-First Revenue Streams & Unit Economics
          </h3>
          <p className="text-sm text-[#526058] mt-0.5">
            Why no farmer subscription: 85%+ of Bihar farmers are marginal (&lt;1 ha) with low willingness to pay upfront for software. Monetization sits on the institutional side.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E6DF] text-xs font-semibold text-[#526058]">
                <th className="py-3 pr-4">Revenue Stream</th>
                <th className="py-3 px-4">Who Pays</th>
                <th className="py-3 px-4">Pricing Model (INR)</th>
                <th className="py-3 pl-4">Unit Economics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {REVENUE_STREAMS.map((row) => (
                <tr key={row.stream}>
                  <td className="py-3.5 pr-4 font-bold text-[#111C17] align-top">
                    {row.stream}
                  </td>
                  <td className="py-3.5 px-4 text-[#2D3B34] align-top">{row.payer}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#143D2B] font-semibold align-top">
                    {row.pricing}
                  </td>
                  <td className="py-3.5 pl-4 text-[#2D3B34] align-top leading-relaxed">
                    {row.unitEconomics}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E2E6DF] rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-bold text-[#111C17]">
            04. Low-Connectivity Go-To-Market Channels
          </h3>
          <div className="divide-y divide-[#ECEFE9]">
            {GTM_CHANNELS.map((item) => (
              <div key={item.channel} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                <div className="text-sm font-bold text-[#111C17]">{item.channel}</div>
                <p className="text-sm text-[#2D3B34] leading-relaxed">{item.tactic}</p>
                <div className="text-xs text-[#526058]">
                  Repeat loop: {item.seasonLoop}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-[#E2E6DF] rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-bold text-[#111C17]">
            05. Cost Drivers & Operational Risk Mitigations
          </h3>
          <div className="divide-y divide-[#ECEFE9]">
            {RISK_MITIGATIONS.map((item) => (
              <div key={item.risk} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                <div className="text-sm font-bold text-[#111C17]">{item.risk}</div>
                <div className="text-xs text-[#991B1B]">{item.impact}</div>
                <p className="text-sm text-[#2D3B34] leading-relaxed">
                  Mitigation: {item.mitigation}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="bg-white border border-[#E2E6DF] rounded-2xl p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#111C17]">
          06. Phased Execution Roadmap
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ROADMAP_PHASES.map((phase) => (
            <div
              key={phase.phase}
              className="bg-[#F8FAF6] border border-[#E2E6DF] rounded-xl p-4 space-y-2"
            >
              <div className="text-sm font-bold text-[#143D2B]">{phase.phase}</div>
              <p className="text-sm text-[#2D3B34] leading-relaxed">{phase.scope}</p>
              <div className="text-xs font-medium text-[#526058] pt-1 border-t border-[#E2E6DF]">
                KPIs: {phase.kpis}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
