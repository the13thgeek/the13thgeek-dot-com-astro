import React, { useState, useEffect } from 'react';
import './Mainframe.scss';

const Mainframe = () => {

  interface RankItem {
    active_card: string | null;
    exp: number;
    id: number;
    is_premium: number;
    level: number;
    level_progress: number;
    sub_months: number;
    active_nameplate: string | null;
    sysname: string;
    team: string | null;
    title: string;
    twitch_avatar: string;
    twitch_display_name: string;
    values: number;
  }
  const [rankData, setRankData] = useState<RankItem[]>([]); 
  const [checkInData, setCheckInData] = useState<RankItem[]>([]);

  useEffect(() => {
    const fetchRanking = async(rank_type: string, items_to_show: number)  => {  
      try {
        const response = await fetch(`${import.meta.env.PUBLIC_CLOUD_URL}/mainframe/ranking`,
          {
            method: 'POST',
            headers: {
              "x-api-key": import.meta.env.PUBLIC_CLOUD_API_KEY,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              rank_type: rank_type, items_to_show: items_to_show
            })
          });
        if(response) {
          const result = await response.json();
          const ranks = result.data;          
          
          if(rank_type === "exp") {
            setRankData(ranks);
            console.log('[Ranking] Fetched EXP ranking data:', ranks);
          } else if(rank_type === "checkins_last") {
            setCheckInData(ranks);
            console.log('[Ranking] Fetched Check-ins ranking data:', ranks);
          }
        }
      } catch(e) {
        console.log('[Ranking] Error: ' +  (e instanceof Error ? e.message : String(e)));
      }
    };

    fetchRanking("exp", 45);
    fetchRanking("checkins_last", 55);

  },[]);

  const getTileStyle = (sub_months: number) => {
    let style = "";
    if(sub_months >= 36) {
      style = "rainbow";
    } else if(sub_months >= 24) {
      style = "aurora";
    } else if(sub_months >= 18) {
      style = "sunset";
    } else if(sub_months >= 12) {
      style = "ember";
    } else if(sub_months >= 6) {
      style = "ash";
    } else {
      style = "slate";
    }

    return style;
  }

  return (
    <div className="mf-content">
        <div>A</div>
        <div className="top5" style={{maxWidth: '300px'}}>
          <h3>Top Operatives</h3>
          <ol>
            {rankData.length > 0 ? rankData.map((item) => (
            <li key={item.id} className={getTileStyle(item.sub_months)}>
              <div className="nameplate">
                <div className="design">
                  <img src={`/assets/twitch/nameplates/${item.sysname}.png`} alt={item.active_nameplate} />
                </div>
                <div className="user-info">
                  <p className="level">{item.level}</p>
                  <hr />
                  <p className="username">{item.twitch_display_name}</p>
                  <p className="title">{/* item.title */}&nbsp;</p>
                </div>
              </div>
            </li>
            )) : <li>Loading...</li>}
          </ol>
        </div>
        <div className="top5">
          <h3>Latest Check-ins</h3>
          <ol>
            {checkInData.length > 0 ? checkInData.map((item) => (
            <li key={item.id} className={getTileStyle(item.sub_months)}>
              <div className="nameplate">
                <div className="design">
                  <img src={`/assets/twitch/nameplates/${item.sysname}.png`} alt={item.active_nameplate} />
                </div>
                <div className="user-info">
                  <p className="level">{item.level}</p>
                  <hr />
                  <p className="username">{item.twitch_display_name}</p>
                  <p className="title">{/* item.title */}&nbsp;</p>
                </div>
              </div>
            </li>
            )) : <li>Loading...</li>}
          </ol>
        </div>
    </div>
  )
}

export default Mainframe