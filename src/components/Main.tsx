import React from "react";
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import '../assets/styles/Main.scss';

function Main() {

  return (
    <div className="container">
      <div className="about-section">
        <div className="content">
          <div className="social_icons">
            <a href="https://github.com/bcroley/mygrcportfolio" target="_blank" rel="noreferrer"><GitHubIcon/></a>
            <a href="https://www.linkedin.com/in/braxton-croley/" target="_blank" rel="noreferrer"><LinkedInIcon/></a>
          </div>
          <h1>Braxton Croley</h1>
          <p>GRC & Technical Risk Professional</p>

          <div className="mobile_social_icons">
            <a href="https://github.com/bcroley/mygrcportfolio" target="_blank" rel="noreferrer"><GitHubIcon/></a>
            <a href="https://www.linkedin.com/in/braxton-croley/" target="_blank" rel="noreferrer"><LinkedInIcon/></a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Main;