import React from "react";
import "../static/styles/Portlet.css";
import { Link } from "react-router-dom";
import DulangImg from "../assets/dulangrasa.avif";
import coffeeImg from "../assets/coffee.avif";
import chefsigImg from "../assets/chefsig.avif";

const Portlet = () => {
  return (
    <section className="food-experience-section">
      <div className="container text-center">
        <h2 className="section-title">Food Experience</h2>
        <p className="section-description">
          Enjoy the authentic flavors of Singapore with our upcoming community
          events.
        </p>

        <div className="row">
          <div className="col-md-4">
            <div className="card event-card">
              <img
                src={DulangImg}
                alt="Dulang Rasa Singapura"
                className="card-img-top"
              />
              <div className="card-body">
                <h3 className="card-title">
                  <Link to={`/restaurant/16`} className="clean-link">
                    Dulang Rasa Singapur
                  </Link>
                </h3>
                <p className="card-text">
                  Plater filled with 7 heritage favourites, back by popular
                  demand.
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card event-card">
              <img src={coffeeImg} alt="coffee" className="card-img-top" />
              <div className="card-body">
                <h3 className="card-title">
                  <Link to={`/restaurant/10`} className="clean-link">
                    TiongHoe Speciality Coffee
                  </Link>
                </h3>
                <p className="card-text">Coffee brewing Workshop Experience</p>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card event-card">
              <img
                src={chefsigImg}
                alt="Fundraising"
                className="card-img-top"
              />
              <div className="card-body">
                <h3 className="card-title">
                  <Link to={`/restaurant/27`} className="clean-link">
                    Man Fu Yuan
                  </Link>
                </h3>
                <p className="card-text">
                  Cantonese Fine Dining
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Portlet;
