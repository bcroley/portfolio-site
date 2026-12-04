import React from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faScaleBalanced, faFileLines, faChartColumn, faUsers } from '@fortawesome/free-solid-svg-icons';
import '../assets/styles/Governance.scss';

function Governance() {
    return (
    <div className="governance-container" id="governance">
        <h1>Data and AI Governance</h1>
        <p className="governance-intro">
            I help organizations put responsible AI governance and data governance into practice. That means clear decision rights and escalation paths, written standards people can follow, a council that actually decides things, and KPIs for maturity, adoption, data quality, and AI oversight. The work is useful only if it changes operating processes, not just slide decks.
        </p>
        <div className="governance-grid">
            <div className="governance-card">
                <FontAwesomeIcon icon={faScaleBalanced} size="2x"/>
                <h3>Decision rights and accountability</h3>
                <p>A RACI that names data owners, data stewards, AI use-case owners, and the path to escalate conflicts or high-risk exceptions.</p>
            </div>
            <div className="governance-card">
                <FontAwesomeIcon icon={faFileLines} size="2x"/>
                <h3>Standards and intake</h3>
                <p>Policies, standards, and procedures for data classification and acceptable AI use, plus a risk-tiered intake path so review is proportionate.</p>
            </div>
            <div className="governance-card">
                <FontAwesomeIcon icon={faChartColumn} size="2x"/>
                <h3>Measurement</h3>
                <p>A maturity assessment, gap remediation tracking, and a small KPI catalog for governance maturity, roadmap progress, adoption, and data quality.</p>
            </div>
            <div className="governance-card">
                <FontAwesomeIcon icon={faUsers} size="2x"/>
                <h3>Operating cadence</h3>
                <p>A governance council charter, agenda, and decision log, with a change management plan for rolling standards into platforms and workflows.</p>
            </div>
        </div>
        <div className="governance-featured">
            <h2>Featured work</h2>
            <ul>
                <li>
                    <a href="https://github.com/bcroley/data-ai-governance-playbook" target="_blank" rel="noreferrer">Data and AI Governance Playbook</a>
                    <p>Document-only kit: decision rights, intake and risk tiers, standards, maturity and KPIs, council kit, NIST AI RMF mapping.</p>
                </li>
                <li>
                    <a href="https://github.com/bcroley/mygrcportfolio/tree/main/grc-assessment-engine" target="_blank" rel="noreferrer">Multi-Framework GRC Assessment Engine</a>
                    <p>Control mapping, honest coverage measurement, and gap remediation.</p>
                </li>
                <li>
                    <a href="https://github.com/bcroley/ai-governance" target="_blank" rel="noreferrer">AI Governance Lab</a>
                    <p>A responsible AI access-control lab on short-lived, scoped tokens and audit trails, using synthetic data only.</p>
                </li>
            </ul>
        </div>
        <p className="governance-note">
            Framework documents in these projects are mappings, not compliance certifications. Examples use fictional scenarios and synthetic data only.
        </p>
    </div>
    );
}

export default Governance;
