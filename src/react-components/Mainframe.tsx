import React, { useState, useEffect } from 'react';
import './Mainframe.scss';

const Mainframe = () => {
  return (
    <div className="mf-content">
        <div>A</div>
        <div>B</div>
        <div className="top5">
          <h3>Top Players</h3>
          <ul>
            <li>
              <div className="nameplate">
                <div className="design"></div>
                <div className="user-info">
                  <p className="level">13</p>
                  <hr />
                  <p className="username">PlayerName 1</p>
                  <p className="title">Title</p>
                </div>
              </div>
            </li>
            <li>
              <div className="nameplate">
                <div className="design"></div>
                <div className="user-info">
                  <p className="level">13</p>
                  <hr />
                  <p className="username">PlayerName 2</p>
                  <p className="title">Title</p>
                </div>
              </div>
            </li>
            <li>
              <div className="nameplate">
                <div className="design"></div>
                <div className="user-info">
                  <p className="level">13</p>
                  <hr />
                  <p className="username">PlayerName 3</p>
                  <p className="title">Title</p>
                </div>
              </div>
            </li>
            <li>
              <div className="nameplate">
                <div className="design"></div>
                <div className="user-info">
                  <p className="level">13</p>
                  <hr />
                  <p className="username">PlayerName 4</p>
                  <p className="title">Title</p>
                </div>
              </div>
            </li>
            <li>
              <div className="nameplate">
                <div className="design"></div>
                <div className="user-info">
                  <p className="level">13</p>
                  <hr />
                  <p className="username">PlayerName 5</p>
                  <p className="title">Title</p>
                </div>
              </div>
            </li>
          </ul>
        </div>
    </div>
  )
}

export default Mainframe