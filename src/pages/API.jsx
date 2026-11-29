import React, { Component } from "react";
import { withTranslation } from "react-i18next";

class ApiPanel extends Component {

  componentDidMount() {
    const { t } = this.props;
    document.title = "B.F | API Panel";
    const el = document.getElementById("tittle");
    if (el) el.innerText = t("API Panel");
  }

  render() {
    return (
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="card exchange">
              <div className="card-header d-block">
                <h2 className="heading">API Panel</h2>
                <p className="mt-3">
                  This panel has been disabled. The provider API requires a
                  backend service with private credentials that are no longer
                  exposed by this frontend.
                </p>
                <p className="mt-3">
                  If you are a provider and need to manage your settings,
                  please contact support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const ApiPanelWithTranslation = withTranslation()(ApiPanel);
export default ApiPanelWithTranslation;