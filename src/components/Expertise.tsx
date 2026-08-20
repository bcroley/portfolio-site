import React from "react";
import '@fortawesome/free-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldHalved, faMagnifyingGlassChart, faCode } from '@fortawesome/free-solid-svg-icons';
import Chip from '@mui/material/Chip';
import '../assets/styles/Expertise.scss';

const labelsFirst = [
    "NIST CSF",
    "CIS Controls",
    "FFIEC",
    "GLBA",
    "PCI-DSS",
    "SOX",
    "NIST 800-53 / RMF",
    "ISO 27001",
    "COBIT",
    "HIPAA"
];

const labelsSecond = [
    "Inherent & Residual Risk",
    "5x5 Risk Scoring",
    "SOC 1 / SOC 2 Review",
    "Third-Party Risk",
    "Audit Evidence Management",
    "KRI / KPI Reporting",
];

const labelsThird = [
    "Python",
    "Power BI",
    "GRC Archer",
    "Drata",
    "ServiceNow",
    "Azure / Entra ID",
    "AWS",
    "Microsoft Purview",
];

function Expertise() {
    return (
    <div className="container" id="expertise">
        <div className="skills-container">
            <h1>Expertise</h1>
            <div className="skills-grid">
                <div className="skill">
                    <FontAwesomeIcon icon={faShieldHalved} size="3x"/>
                    <h3>Governance & Control Frameworks</h3>
                    <p>I maintain control libraries and map controls across multiple regulatory and industry frameworks so they stay consistent, traceable, and ready for audit or examination.</p>
                    <div className="flex-chips">
                        <span className="chip-title">Frameworks:</span>
                        {labelsFirst.map((label, index) => (
                            <Chip key={index} className='chip' label={label} />
                        ))}
                    </div>
                </div>

                <div className="skill">
                    <FontAwesomeIcon icon={faMagnifyingGlassChart} size="3x"/>
                    <h3>Risk Assessment & Reporting</h3>
                    <p>I evaluate the design and operating effectiveness of controls, identify gaps, and drive practical remediation, then report it back through KRIs, KPIs, and control-effectiveness dashboards.</p>
                    <div className="flex-chips">
                        <span className="chip-title">Focus areas:</span>
                        {labelsSecond.map((label, index) => (
                            <Chip key={index} className='chip' label={label} />
                        ))}
                    </div>
                </div>

                <div className="skill">
                    <FontAwesomeIcon icon={faCode} size="3x"/>
                    <h3>Assessment Tooling</h3>
                    <p>I build my own Python tooling that validates control mappings against live authoritative catalogs instead of trusting hardcoded or remembered references.</p>
                    <div className="flex-chips">
                        <span className="chip-title">Platforms & tools:</span>
                        {labelsThird.map((label, index) => (
                            <Chip key={index} className='chip' label={label} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
    );
}

export default Expertise;