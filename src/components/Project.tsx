import React from "react";
import pipelineRun from '../assets/images/grc-pipeline-run.png';
import validationReject from '../assets/images/grc-validation-reject.png';
import '../assets/styles/Project.scss';

function Project() {
    return(
    <div className="projects-container" id="projects">
        <h1>Personal Projects</h1>
        <div className="projects-grid">
            <div className="project">
                <a href="https://github.com/bcroley/mygrcportfolio/tree/main/grc-assessment-engine" target="_blank" rel="noreferrer"><img src={pipelineRun} className="zoom" alt="thumbnail" width="100%"/></a>
                <a href="https://github.com/bcroley/mygrcportfolio/tree/main/grc-assessment-engine" target="_blank" rel="noreferrer"><h2>Multi-Framework GRC Assessment Engine</h2></a>
                <p>Solo-built Python pipeline that validates every control mapping in real time against the live Secure Controls Framework (SCF) catalog (1,468 controls), applies a 5x5 likelihood/impact risk-scoring model, and generates multi-framework coverage reports. The pipeline halts rather than publish an unverified control mapping.</p>
            </div>
            <div className="project">
                <a href="https://github.com/bcroley/mygrcportfolio/tree/main/grc-assessment-engine" target="_blank" rel="noreferrer"><img src={validationReject} className="zoom" alt="thumbnail" width="100%"/></a>
                <a href="https://github.com/bcroley/mygrcportfolio/tree/main/grc-assessment-engine" target="_blank" rel="noreferrer"><h2>Example Clinic GRC Assessment</h2></a>
                <p>A full assessment run of the engine against a fictional outpatient clinic scenario, mapping structured findings to verified SCF controls and HIPAA references. Demonstrates the validation gate: a mistyped control ID (PHY-03) is rejected before it can reach a report.</p>
            </div>
            <div className="project project-span">
                <a href="https://github.com/bcroley/data-ai-governance-playbook" target="_blank" rel="noreferrer"><h2>Data and AI Governance Playbook</h2></a>
                <p>A document-only playbook for enterprise data and AI governance, including a RACI and decision rights model, AI use-case intake and risk tiering, standards for acceptable use and data classification, a maturity assessment, a KPI catalog, a council charter and decision log, a NIST AI RMF mapping, and a change management plan.</p>
            </div>
        </div>
    </div>
    );
}

export default Project;
