import React from "react";
import '@fortawesome/free-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase } from '@fortawesome/free-solid-svg-icons';
import { VerticalTimeline, VerticalTimelineElement }  from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import '../assets/styles/Timeline.scss'

function Timeline() {
  return (
    <div id="history">
      <div className="items-container">
        <h1>Career History</h1>
        <VerticalTimeline>
          <VerticalTimelineElement
            className="vertical-timeline-element--work"
            contentStyle={{ background: 'white', color: 'rgb(39, 40, 34)' }}
            contentArrowStyle={{ borderRight: '7px solid  white' }}
            date="July 2024 - Present"
            iconStyle={{ background: '#5000ca', color: 'rgb(39, 40, 34)' }}
            icon={<FontAwesomeIcon icon={faBriefcase} />}
          >
            <h3 className="vertical-timeline-element-title">GRC / Privacy Consultant</h3>
            <h4 className="vertical-timeline-element-subtitle">Regulated Healthcare & Financial Services</h4>
            <p>
              Lead PCI-DSS program development, HIPAA privacy and security program support, multi-framework
              risk reporting aligned to NIST SP 800-53 and ISO 27001, and serve as primary liaison
              between control owners and auditors during external audit cycles.
            </p>
          </VerticalTimelineElement>
          <VerticalTimelineElement
            className="vertical-timeline-element--work"
            date="June 2023 - July 2024"
            iconStyle={{ background: '#5000ca', color: 'rgb(39, 40, 34)' }}
            icon={<FontAwesomeIcon icon={faBriefcase} />}
          >
            <h3 className="vertical-timeline-element-title">Technical Project Manager</h3>
            <h4 className="vertical-timeline-element-subtitle">SaaS Provider</h4>
            <p>
              Developed standardized compliance reporting templates and audit evidence tracking
              workflows, conducted HIPAA control gap assessments, and managed client-facing
              compliance engagements across healthcare and government environments.
            </p>
          </VerticalTimelineElement>
          <VerticalTimelineElement
            className="vertical-timeline-element--work"
            date="November 2020 - June 2023"
            iconStyle={{ background: '#5000ca', color: 'rgb(39, 40, 34)' }}
            icon={<FontAwesomeIcon icon={faBriefcase} />}
          >
            <h3 className="vertical-timeline-element-title">Technical Support Engineer</h3>
            <h4 className="vertical-timeline-element-subtitle">SaaS Provider</h4>
            <p>
              Analyzed infrastructure security control data against FISMA standards and maintained
              HIPAA-aligned compliance records in alignment with NIST SP 800-53 and RMF.
            </p>
          </VerticalTimelineElement>
          <VerticalTimelineElement
            className="vertical-timeline-element--work"
            date="January 2020 - October 2020"
            iconStyle={{ background: '#5000ca', color: 'rgb(39, 40, 34)' }}
            icon={<FontAwesomeIcon icon={faBriefcase} />}
          >
            <h3 className="vertical-timeline-element-title">Help Desk Agent</h3>
            <h4 className="vertical-timeline-element-subtitle">Confidential</h4>
            <p>
              Delivered HIPAA and NIST 800-53 compliance guidance to healthcare clients and
              conducted quarterly IAM access reviews and control validations.
            </p>
          </VerticalTimelineElement>
        </VerticalTimeline>
      </div>
    </div>
  );
}

export default Timeline;