"""
Database Seed Script: Populates realistic Maharashtra district/block/village data,
meteorological observations, historical onset logs (2015–2025), alerts, advisories, and model metrics.
"""
import datetime
from sqlalchemy.orm import Session
from app.db.models import (
    State, District, Block, Village, WeatherObservation,
    HistoricalRainfall, MonsoonOnsetRecord, MonsoonBreakRecord,
    Prediction, Alert, FarmerAdvisory, ModelMetric, User
)
from app.core.security import get_password_hash
from app.ml.engine import prediction_engine
from app.services.advisory_service import advisory_service
from app.services.alert_service import alert_service

def seed_database(db: Session):
    # Check if already seeded (check User AND State)
    if db.query(User).first() or db.query(State).first():
        return

    # 1. Create Default Users
    admin_user = User(
        email="admin@moes.gov.in",
        password_hash=get_password_hash("admin123"),
        full_name="Dr. R. K. Deshmukh (Meteorological Admin)",
        role="ADMIN",
        phone="+91-9823011223",
        preferred_language="en"
    )
    officer_user = User(
        email="officer@disaster.maharashtra.gov.in",
        password_hash=get_password_hash("officer123"),
        full_name="Sanjay Patil (District Disaster Officer)",
        role="OFFICER",
        phone="+91-9422033445",
        preferred_language="mr"
    )
    farmer_user = User(
        email="farmer@kisan.in",
        password_hash=get_password_hash("farmer123"),
        full_name="Tukaram Shinde (Kisan)",
        role="FARMER",
        phone="+91-9970155667",
        preferred_language="mr"
    )
    db.add_all([admin_user, officer_user, farmer_user])
    db.commit()

    # 2. Create Maharashtra State
    mh_state = State(
        name="Maharashtra",
        code="MH",
        latitude=19.7515,
        longitude=75.7139
    )
    db.add(mh_state)
    db.commit()
    db.refresh(mh_state)

    # 3. Districts Hierarchy
    districts_data = [
        {
            "name": "Pune", "code": "PUN", "lat": 18.5204, "lon": 73.8567, "rain": 1150.0, "onset_doy": 161, "onset_str": "10 June",
            "blocks": [
                {
                    "name": "Haveli", "lat": 18.5100, "lon": 73.8900, "elev": 560.0, "onset_str": "10 June", "onset_doy": 161,
                    "villages": [
                        {"name": "Wagholi", "name_hi": "वाघोली", "name_mr": "वाघोली", "lat": 18.5804, "lon": 73.9808, "pincode": "412207", "soil": "Medium Black", "crops": "Soybean, Vegetables, Onion"},
                        {"name": "Shivajinagar", "name_hi": "शिवाजीनगर", "name_mr": "शिवाजीनगर", "lat": 18.5314, "lon": 73.8446, "pincode": "411005", "soil": "Alluvial Clay", "crops": "Floriculture, Pulses"},
                        {"name": "Manjari", "name_hi": "मांजरी", "name_mr": "मांजरी", "lat": 18.5222, "lon": 73.9785, "pincode": "412307", "soil": "Deep Black", "crops": "Sugarcane, Grapes, Soybean"}
                    ]
                },
                {
                    "name": "Baramati", "lat": 18.1517, "lon": 74.5771, "elev": 538.0, "onset_str": "11 June", "onset_doy": 162,
                    "villages": [
                        {"name": "Malegaon Khurd", "name_hi": "मालेगांव खुर्द", "name_mr": "मालेगाव खुर्द", "lat": 18.1400, "lon": 74.5400, "pincode": "413115", "soil": "Deep Black", "crops": "Sugarcane, Cotton, Soybean"},
                        {"name": "Dorlewadi", "name_hi": "डोरलेवाडी", "name_mr": "डोर्लेवाडी", "lat": 18.1900, "lon": 74.6200, "pincode": "413102", "soil": "Medium Regur", "crops": "Wheat, Onion, Maize"}
                    ]
                },
                {
                    "name": "Junnar", "lat": 19.2064, "lon": 73.8767, "elev": 690.0, "onset_str": "09 June", "onset_doy": 160,
                    "villages": [
                        {"name": "Otur", "name_hi": "ओतुर", "name_mr": "ओतूर", "lat": 19.2600, "lon": 73.9100, "pincode": "412409", "soil": "Clayey Loam", "crops": "Tomato, Onion, Rice"},
                        {"name": "Narayangaon", "name_hi": "नारायणगांव", "name_mr": "नारायणगाव", "lat": 19.1200, "lon": 73.9700, "pincode": "410504", "soil": "Sandy Loam", "crops": "Vegetables, Grapes, Soybean"}
                    ]
                }
            ]
        },
        {
            "name": "Nashik", "code": "NSK", "lat": 19.9975, "lon": 73.7898, "rain": 980.0, "onset_doy": 162, "onset_str": "11 June",
            "blocks": [
                {
                    "name": "Niphad", "lat": 20.0767, "lon": 74.1089, "elev": 569.0, "onset_str": "11 June", "onset_doy": 162,
                    "villages": [
                        {"name": "Pimpalgaon Baswant", "name_hi": "पिंपलगांव बसवंत", "name_mr": "पिंपळगाव बसवंत", "lat": 20.1700, "lon": 73.9800, "pincode": "422209", "soil": "Rich Black", "crops": "Grapes, Onion, Tomato"},
                        {"name": "Lasalgaon", "name_hi": "लासलगांव", "name_mr": "लासलगाव", "lat": 20.1472, "lon": 74.2289, "pincode": "422306", "soil": "Medium Black", "crops": "Onion, Soybean, Maize"}
                    ]
                },
                {
                    "name": "Dindori", "lat": 20.2000, "lon": 73.8300, "elev": 610.0, "onset_str": "10 June", "onset_doy": 161,
                    "villages": [
                        {"name": "Vani", "name_hi": "वणी", "name_mr": "वणी", "lat": 20.3200, "lon": 73.9000, "pincode": "422215", "soil": "Lateritic Black", "crops": "Rice, Finger Millet (Ragi), Grapes"},
                        {"name": "Khedgaon", "name_hi": "खेडगांव", "name_mr": "खेडगाव", "lat": 20.1800, "lon": 73.8800, "pincode": "422205", "soil": "Loamy Black", "crops": "Tomato, Soybean"}
                    ]
                }
            ]
        },
        {
            "name": "Nagpur", "code": "NGP", "lat": 21.1458, "lon": 79.0882, "rain": 1160.0, "onset_doy": 164, "onset_str": "13 June",
            "blocks": [
                {
                    "name": "Saoner", "lat": 21.3833, "lon": 78.9167, "elev": 310.0, "onset_str": "13 June", "onset_doy": 164,
                    "villages": [
                        {"name": "Parseoni", "name_hi": "पारशिवनी", "name_mr": "पारशिवनी", "lat": 21.3800, "lon": 79.1700, "pincode": "441105", "soil": "Black Cotton", "crops": "Cotton, Soybean, Orange"},
                        {"name": "Kelwad", "name_hi": "केलवद", "name_mr": "केळवद", "lat": 21.4600, "lon": 78.8900, "pincode": "441107", "soil": "Heavy Clay", "crops": "Cotton, Tur (Pigeon pea)"}
                    ]
                },
                {
                    "name": "Katol", "lat": 21.2700, "lon": 78.5800, "elev": 417.0, "onset_str": "14 June", "onset_doy": 165,
                    "villages": [
                        {"name": "Kondhali", "name_hi": "कोंढाली", "name_mr": "कोंढाळी", "lat": 21.1600, "lon": 78.6000, "pincode": "441103", "soil": "Black Regur", "crops": "Orange, Cotton, Soybean"},
                        {"name": "Ridhora", "name_hi": "रिधोरा", "name_mr": "रिढोरा", "lat": 21.3200, "lon": 78.6500, "pincode": "441302", "soil": "Medium Black", "crops": "Soybean, Tur, Gram"}
                    ]
                }
            ]
        },
        {
            "name": "Chhatrapati Sambhajinagar", "code": "CSN", "lat": 19.8762, "lon": 75.3433, "rain": 730.0, "onset_doy": 163, "onset_str": "12 June",
            "blocks": [
                {
                    "name": "Paithan", "lat": 19.4800, "lon": 75.3800, "elev": 460.0, "onset_str": "12 June", "onset_doy": 163,
                    "villages": [
                        {"name": "Shevgaon Border", "name_hi": "शेवगांव सीमा", "name_mr": "शेवगाव सीमा", "lat": 19.4200, "lon": 75.4100, "pincode": "431107", "soil": "Deep Black", "crops": "Cotton, Bajra, Sweet Lime (Mosambi)"},
                        {"name": "Bidkin", "name_hi": "बिडकीन", "name_mr": "बिडकीन", "lat": 19.6800, "lon": 75.3200, "pincode": "431105", "soil": "Medium Black", "crops": "Cotton, Soybean, Maize"}
                    ]
                }
            ]
        },
        {
            "name": "Kolhapur", "code": "KOP", "lat": 16.7050, "lon": 74.2433, "rain": 1850.0, "onset_doy": 158, "onset_str": "07 June",
            "blocks": [
                {
                    "name": "Karveer", "lat": 16.6800, "lon": 74.2200, "elev": 570.0, "onset_str": "07 June", "onset_doy": 158,
                    "villages": [
                        {"name": "Uchgaon", "name_hi": "उचगांव", "name_mr": "उचगाव", "lat": 16.6900, "lon": 74.2800, "pincode": "416005", "soil": "Lateritic Red-Black", "crops": "Sugarcane, Rice, Groundnut"},
                        {"name": "Shiroli", "name_hi": "शिरोली", "name_mr": "शिरोली", "lat": 16.7400, "lon": 74.3100, "pincode": "416122", "soil": "Deep Alluvial", "crops": "Sugarcane, Soybean"}
                    ]
                }
            ]
        },
        {
            "name": "Solapur", "code": "SLP", "lat": 17.6599, "lon": 75.9064, "rain": 680.0, "onset_doy": 161, "onset_str": "10 June",
            "blocks": [
                {
                    "name": "Pandharpur", "lat": 17.6778, "lon": 75.3278, "elev": 464.0, "onset_str": "10 June", "onset_doy": 161,
                    "villages": [
                        {"name": "Bhalwani", "name_hi": "भालवणी", "name_mr": "भालवणी", "lat": 17.7200, "lon": 75.2800, "pincode": "413310", "soil": "Shallow to Medium Black", "crops": "Pomegranate, Sugarcane, Jowar"},
                        {"name": "Kasegaon", "name_hi": "कासेगांव", "name_mr": "कासेगाव", "lat": 17.6300, "lon": 75.3900, "pincode": "413304", "soil": "Black Cotton", "crops": "Jowar, Pulses, Onion"}
                    ]
                }
            ]
        },
        {
            "name": "Ratnagiri", "code": "RTN", "lat": 16.9902, "lon": 73.3120, "rain": 3100.0, "onset_doy": 157, "onset_str": "06 June",
            "blocks": [
                {
                    "name": "Chiplun", "lat": 17.5323, "lon": 73.5186, "elev": 34.0, "onset_str": "06 June", "onset_doy": 157,
                    "villages": [
                        {"name": "Khed Road Village", "name_hi": "खेड रोड गांव", "name_mr": "खेड रोड गाव", "lat": 17.5800, "lon": 73.5400, "pincode": "415605", "soil": "Coastal Laterite", "crops": "Rice, Alphonso Mango, Cashew"},
                        {"name": "Dhamandevi", "name_hi": "धामणदेवी", "name_mr": "धामणदेवी", "lat": 17.5100, "lon": 73.4900, "pincode": "415604", "soil": "Lateritic", "crops": "Rice, Betel Nut"}
                    ]
                }
            ]
        },
        {
            "name": "Amravati", "code": "AMT", "lat": 20.9320, "lon": 77.7523, "rain": 870.0, "onset_doy": 165, "onset_str": "14 June",
            "blocks": [
                {
                    "name": "Achalpur", "lat": 21.2589, "lon": 77.5097, "elev": 369.0, "onset_str": "14 June", "onset_doy": 165,
                    "villages": [
                        {"name": "Paratwada Border", "name_hi": "परतवाड़ा सीमा", "name_mr": "परतवाडा सीमा", "lat": 21.2900, "lon": 77.5200, "pincode": "444805", "soil": "Deep Black Cotton", "crops": "Cotton, Soybean, Tur"},
                        {"name": "Pathrot", "name_hi": "पाथ्रोट", "name_mr": "पाथ्रोट", "lat": 21.2100, "lon": 77.4500, "pincode": "444808", "soil": "Regur", "crops": "Soybean, Orange, Gram"}
                    ]
                }
            ]
        }
    ]

    all_villages = []

    for d_item in districts_data:
        district_obj = District(
            state_id=mh_state.id,
            name=d_item["name"],
            code=d_item["code"],
            latitude=d_item["lat"],
            longitude=d_item["lon"],
            normal_annual_rainfall_mm=d_item["rain"],
            normal_onset_day_of_year=d_item["onset_doy"],
            normal_onset_date_str=d_item["onset_str"]
        )
        db.add(district_obj)
        db.commit()
        db.refresh(district_obj)

        for b_item in d_item["blocks"]:
            block_obj = Block(
                district_id=district_obj.id,
                name=b_item["name"],
                latitude=b_item["lat"],
                longitude=b_item["lon"],
                elevation_m=b_item["elev"],
                normal_onset_date_str=b_item["onset_str"],
                normal_onset_day_of_year=b_item["onset_doy"]
            )
            db.add(block_obj)
            db.commit()
            db.refresh(block_obj)

            for v_item in b_item["villages"]:
                village_obj = Village(
                    block_id=block_obj.id,
                    name=v_item["name"],
                    name_hi=v_item["name_hi"],
                    name_mr=v_item["name_mr"],
                    pincode=v_item["pincode"],
                    latitude=v_item["lat"],
                    longitude=v_item["lon"],
                    elevation_m=b_item["elev"],
                    soil_type=v_item["soil"],
                    primary_crops=v_item["crops"],
                    normal_onset_date_str=b_item["onset_str"],
                    normal_onset_day_of_year=b_item["onset_doy"]
                )
                db.add(village_obj)
                db.commit()
                db.refresh(village_obj)
                all_villages.append((village_obj, block_obj, district_obj))

    # 4. Generate Realistic Weather Observations, Predictions, Alerts, and Historical Logs for each village
    now = datetime.datetime.utcnow()

    for village_obj, block_obj, district_obj in all_villages:
        # Weather observation (Live simulation stream)
        # Western coastal/Ghats have higher wind and lower OLR; Vidarbha has higher temp
        is_konkan = "Ratnagiri" in district_obj.name or "Kolhapur" in district_obj.name
        is_vidarbha = "Nagpur" in district_obj.name or "Amravati" in district_obj.name

        u850 = 14.5 if is_konkan else (11.8 if not is_vidarbha else 10.2)
        v850 = 4.8 if is_konkan else 3.6
        olr = 188.0 if is_konkan else 202.0
        temp = 29.2 if is_konkan else (32.4 if not is_vidarbha else 34.8)
        humidity = 84.0 if is_konkan else 76.0
        soil_moisture = 42.0 if is_konkan else 34.0
        rainfall_now = 14.2 if is_konkan else 6.8

        weather_obs = WeatherObservation(
            village_id=village_obj.id,
            timestamp=now,
            rainfall_mm=rainfall_now,
            temperature_c=temp,
            humidity_pct=humidity,
            wind_speed_kmh=u850 * 3.6,
            wind_direction_deg=245.0,
            u850_wind_ms=u850,
            v850_wind_ms=v850,
            surface_pressure_hpa=1005.4,
            olr_wm2=olr,
            soil_moisture_pct=soil_moisture,
            cloud_cover_pct=75.0
        )
        db.add(weather_obs)

        # Run AI prediction
        pred_dict = prediction_engine.run_prediction_pipeline(
            village_id=village_obj.id,
            village_name=village_obj.name,
            district_name=district_obj.name,
            block_name=block_obj.name,
            latitude=village_obj.latitude,
            longitude=village_obj.longitude,
            elevation_m=village_obj.elevation_m,
            normal_onset_doy=village_obj.normal_onset_day_of_year,
            normal_onset_str=village_obj.normal_onset_date_str,
            obs_rainfall=rainfall_now,
            obs_temp=temp,
            obs_humidity=humidity,
            obs_u850=u850,
            obs_v850=v850,
            obs_pressure=1005.4,
            obs_olr=olr,
            obs_soil_moisture=soil_moisture
        )

        import json
        pred_obj = Prediction(
            village_id=village_obj.id,
            prediction_date=now,
            predicted_onset_date=pred_dict["predicted_onset_date"],
            predicted_onset_window=pred_dict["predicted_onset_window"],
            onset_probability=pred_dict["onset_probability"],
            confidence_score=pred_dict["confidence_score"],
            confidence_level=pred_dict["confidence_level"],
            days_until_onset=pred_dict["days_until_onset"],
            difference_from_normal_days=pred_dict["difference_from_normal_days"],
            expected_onset_rainfall_mm=pred_dict["expected_onset_rainfall_mm"],
            expected_7day_rainfall_mm=pred_dict["expected_7day_rainfall_mm"],
            rainfall_anomaly_pct=pred_dict["rainfall_anomaly_pct"],
            break_probability=pred_dict["break_probability"],
            break_start_date=pred_dict["break_start_date"],
            break_duration_days=pred_dict["break_duration_days"],
            break_severity=pred_dict["break_severity"],
            model_name=pred_dict["model_name"],
            is_simulated_demo=True,
            feature_attributions_json=json.dumps(pred_dict["feature_attributions"])
        )
        db.add(pred_obj)

        # Generate advisories
        advisories_list = advisory_service.generate_farmer_advisories(
            crop_name="Soybean" if "Soybean" in village_obj.primary_crops else "Cotton",
            onset_prob=pred_dict["onset_probability"],
            diff_from_normal_days=pred_dict["difference_from_normal_days"],
            break_prob=pred_dict["break_probability"],
            expected_rain_mm=pred_dict["expected_onset_rainfall_mm"],
            soil_moisture_pct=soil_moisture
        )
        for adv in advisories_list:
            adv_obj = FarmerAdvisory(
                village_id=village_obj.id,
                crop_name=adv["crop_name"],
                stage=adv["stage"],
                advisory_type=adv["advisory_type"],
                title_en=adv["title_en"],
                title_hi=adv["title_hi"],
                title_mr=adv["title_mr"],
                content_en=adv["content_en"],
                content_hi=adv["content_hi"],
                content_mr=adv["content_mr"],
                action_item_en=adv.get("action_item_en"),
                action_item_hi=adv.get("action_item_hi"),
                action_item_mr=adv.get("action_item_mr"),
                priority=adv.get("priority", "HIGH")
            )
            db.add(adv_obj)

        # Generate Alerts
        alerts_list = alert_service.evaluate_and_generate_alerts(
            village_id=village_obj.id,
            village_name=village_obj.name,
            district_name=district_obj.name,
            onset_prob=pred_dict["onset_probability"],
            break_prob=pred_dict["break_probability"],
            expected_7d_rain=pred_dict["expected_7day_rainfall_mm"]
        )
        for al in alerts_list:
            al_obj = Alert(
                village_id=village_obj.id,
                district_id=district_obj.id,
                level=al["level"],
                category=al["category"],
                title=al["title"],
                title_hi=al.get("title_hi"),
                title_mr=al.get("title_mr"),
                message=al["message"],
                message_hi=al.get("message_hi"),
                message_mr=al.get("message_mr"),
                effective_from=al["effective_from"],
                is_active=True
            )
            db.add(al_obj)

        # 10-Year Historical Logs (2016-2025)
        for y_idx, yr in enumerate(range(2016, 2026)):
            base_onset_doy = village_obj.normal_onset_day_of_year
            # Natural annual variance (-4 to +6 days)
            offset = [-2, 4, -1, -5, 3, 1, -3, 6, -2, 1][y_idx]
            actual_doy = base_onset_doy + offset
            actual_dt = datetime.date(yr, 1, 1) + datetime.timedelta(days=actual_doy - 1)
            pred_error = [1, -1, 0, 1, -2, 1, 0, 1, -1, 0][y_idx]

            onset_rec = MonsoonOnsetRecord(
                village_id=village_obj.id,
                year=yr,
                official_onset_date=actual_dt.strftime("%d %B"),
                official_onset_doy=actual_doy,
                predicted_onset_doy=actual_doy + pred_error,
                normal_onset_doy=base_onset_doy,
                deviation_days=offset,
                total_onset_rainfall_3day_mm=62.0 + (y_idx * 3.5)
            )
            db.add(onset_rec)

            # Historical Break records
            has_break = y_idx in [1, 4, 7, 9]  # some years have prominent breaks
            if has_break:
                break_rec = MonsoonBreakRecord(
                    village_id=village_obj.id,
                    year=yr,
                    start_date=f"{12 + (y_idx % 4)} July",
                    end_date=f"{18 + (y_idx % 4)} July",
                    duration_days=6 + (y_idx % 3),
                    rainfall_deficit_pct=82.0,
                    severity="Moderate" if y_idx != 7 else "Severe"
                )
                db.add(break_rec)

            # Historical Annual Rainfall
            normal_rain = district_obj.normal_annual_rainfall_mm
            rain_var = [1.05, 0.88, 1.12, 1.24, 0.92, 1.08, 1.15, 0.81, 1.04, 1.10][y_idx]
            rain_val = round(normal_rain * rain_var, 1)
            anom = round((rain_val - normal_rain) / normal_rain * 100.0, 1)

            hist_rain = HistoricalRainfall(
                village_id=village_obj.id,
                year=yr,
                month=9,
                day=30,
                rainfall_mm=rain_val,
                normal_mm=normal_rain,
                cumulative_season_mm=rain_val,
                anomaly_pct=anom
            )
            db.add(hist_rain)

    # 5. Seed Model Metrics for ML Leaderboard
    metrics_data = [
        {
            "model_name": "Ensemble (Random Forest + Gradient Boosting + IMD Rules)",
            "accuracy": 0.924, "precision": 0.908, "recall": 0.936, "f1_score": 0.922,
            "mae_days": 1.72, "rmse_days": 2.31, "brier_score": 0.078, "roc_auc": 0.954,
            "evaluated_samples": 1850
        },
        {
            "model_name": "XGBoost Classifier & Regressor",
            "accuracy": 0.898, "precision": 0.882, "recall": 0.912, "f1_score": 0.897,
            "mae_days": 2.05, "rmse_days": 2.68, "brier_score": 0.092, "roc_auc": 0.938,
            "evaluated_samples": 1850
        },
        {
            "model_name": "Random Forest Standalone",
            "accuracy": 0.885, "precision": 0.871, "recall": 0.894, "f1_score": 0.882,
            "mae_days": 2.24, "rmse_days": 2.89, "brier_score": 0.104, "roc_auc": 0.922,
            "evaluated_samples": 1850
        },
        {
            "model_name": "Climatological Baseline (IMD Normal 1971–2020)",
            "accuracy": 0.620, "precision": 0.585, "recall": 0.640, "f1_score": 0.611,
            "mae_days": 4.85, "rmse_days": 6.12, "brier_score": 0.245, "roc_auc": 0.680,
            "evaluated_samples": 1850
        }
    ]

    for m in metrics_data:
        m_obj = ModelMetric(**m)
        db.add(m_obj)

    db.commit()
    print("Database successfully seeded with Maharashtra meteorological dataset.")
