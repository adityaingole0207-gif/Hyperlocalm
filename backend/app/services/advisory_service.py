"""
Multilingual Agricultural Advisory Service.
Generates crop-specific, action-oriented advisories in English, Hindi, and Marathi.
"""
from typing import List, Dict, Any

class AdvisoryService:
    @staticmethod
    def generate_farmer_advisories(
        crop_name: str,
        onset_prob: float,
        diff_from_normal_days: int,
        break_prob: float,
        expected_rain_mm: float,
        soil_moisture_pct: float
    ) -> List[Dict[str, Any]]:
        """
        Generates actionable rural advisories based on meteorological conditions.
        """
        advisories = []

        # 1. Sowing / Timing Advisory
        if onset_prob >= 0.75 and soil_moisture_pct >= 30.0:
            advisories.append({
                "crop_name": crop_name,
                "stage": "Land Preparation & Sowing Window",
                "advisory_type": "Sowing",
                "priority": "HIGH",
                "title_en": f"Optimal Sowing Window Approaching for {crop_name}",
                "title_hi": f"{crop_name} के लिए उपयुक्त बुवाई का समय निकट है",
                "title_mr": f"{crop_name} पिकासाठी पेरणीचा योग्य काळ जवळ येत आहे",
                "content_en": f"High monsoon onset probability detected ({int(onset_prob*100)}%). Ensure seed treatment with Rhizobium/Trichoderma. Proceed with sowing once soil receives at least 75 mm of cumulative rainfall and moist depth reaches 10–15 cm.",
                "content_hi": f"मानसून आगमन की उच्च संभावना ({int(onset_prob*100)}%) है। राइजोबियम/ट्राइकोडर्मा से बीज उपचार पूरा करें। जब खेत में कम से कम 75 मिमी बारिश हो जाए और मिट्टी 10-15 सेमी तक नम हो, तब बुवाई करें।",
                "content_mr": f"मान्सून आगमनाची दाट शक्यता ({int(onset_prob*100)}%) आहे. रायझोबियम किंवा ट्रायकोडर्माने बीजप्रक्रिया करा. जमिनीत किमान ७५ मिमी पाऊस पडून १०-१५ सेमी ओल झाल्यावरच पेरणी करा.",
                "action_item_en": "Complete seed treatment & check soil moisture before sowing.",
                "action_item_hi": "बीज उपचार पूरा करें और बुवाई से पहले मिट्टी की नमी जांचें।",
                "action_item_mr": "बीजप्रक्रिया पूर्ण करा आणि पेरणीपूर्वी जमिनीतील ओल तपासा."
            })
        elif diff_from_normal_days > 3:
            advisories.append({
                "crop_name": crop_name,
                "stage": "Pre-Sowing Contingency",
                "advisory_type": "Sowing",
                "priority": "HIGH",
                "title_en": f"Monsoon Delay Expected: Defer {crop_name} Sowing",
                "title_hi": f"मानसून में देरी की संभावना: {crop_name} की बुवाई टालें",
                "title_mr": f"मान्सूनला उशीर होण्याची शक्यता: {crop_name} पेरणी लांबवा",
                "content_en": f"Monsoon onset is trending {diff_from_normal_days} days behind normal. Avoid dry sowing. Prepare short-duration or drought-tolerant crop varieties as contingency.",
                "content_hi": f"मानसून सामान्य से {diff_from_normal_days} दिन देरी से आने की संभावना है। धूल में बुवाई (Dry sowing) से बचें। कम अवधि वाली किस्मों की व्यवस्था रखें।",
                "content_mr": f"मान्सून नेहमीपेक्षा {diff_from_normal_days} दिवस उशिरा येण्याची शक्यता आहे. धूळपेरणी करू नका. कमी कालावधीच्या किंवा दुष्काळ सहन करणाऱ्या वाणांची तयारी ठेवा.",
                "action_item_en": "Delay rain-dependent sowing and wait for sufficient soil moisture.",
                "action_item_hi": "वर्षा आधारित बुवाई में जल्दबाजी न करें और पर्याप्त नमी की प्रतीक्षा करें।",
                "action_item_mr": "पावसावर अवलंबून असणारी पेरणी लांबवा आणि जमिनीत पुरेशी ओल येईपर्यंत थांबा."
            })

        # 2. Drainage & Heavy Rain Advisory
        if expected_rain_mm >= 80.0:
            advisories.append({
                "crop_name": crop_name,
                "stage": "Field Water Management",
                "advisory_type": "Drainage",
                "priority": "HIGH",
                "title_en": "Heavy Rainfall Expected: Clear Field Drainage",
                "title_hi": "भारी वर्षा का अनुमान: खेतों से जल निकासी सुनिश्चित करें",
                "title_mr": "मुसळधार पावसाचा अंदाज: शेतातून पाण्याचा निचरा करा",
                "content_en": f"Intense rainfall ({expected_rain_mm:.0f} mm) is forecast in the onset window. Clear drainage channels to prevent waterlogging in young seedlings. Suspend chemical fertilizer spraying during downpours.",
                "content_hi": f"आगमन अवधि में भारी वर्षा ({expected_rain_mm:.0f} मिमी) की संभावना है। खेतों में पानी जमा होने से रोकने के लिए जल निकासी की नालियां साफ रखें। बारिश के दौरान छिड़काव टालें।",
                "content_mr": f"मान्सून सुरुवातीला मुसळधार पावसाचा ({expected_rain_mm:.0f} मिमी) अंदाज आहे. शेतात पाणी साचू नये म्हणून निचरा चर स्वच्छ ठेवा. जोरदार पावसात खतांची फवारणी करू नका.",
                "action_item_en": "Avoid irrigation and ensure field drainage channels are open.",
                "action_item_hi": "अतिरिक्त सिंचाई से बचें और खेतों की जल निकासी नालियां खुली रखें।",
                "action_item_mr": "अतिरिक्त पाणी देणे टाळा आणि शेतातील पाण्याचा निचरा मोकळा ठेवा."
            })

        # 3. Monsoon Break & Irrigation Advisory
        if break_prob >= 0.40:
            advisories.append({
                "crop_name": crop_name,
                "stage": "Vegetative Growth & Dry Spell Management",
                "advisory_type": "Irrigation",
                "priority": "MEDIUM",
                "title_en": "Monsoon Break Risk: Plan Supplemental Irrigation",
                "title_hi": "मानसून ब्रेक की संभावना: पूरक सिंचाई की योजना बनाएं",
                "title_mr": "मान्सून खंड (Break) धोका: संरक्षित सिंचनाचे नियोजन करा",
                "content_en": f"Monsoon break probability is elevated ({int(break_prob*100)}%). Conserve soil moisture using organic mulching or shallow hoeing. Keep drip/sprinkler systems ready for protective irrigation.",
                "content_hi": f"मानसून में ब्रेक (सूखा अंतराल) की {int(break_prob*100)}% संभावना है। जैविक मल्चिंग या हल्की गुड़ाई करके मिट्टी की नमी संरक्षित करें। ड्रिप या स्प्रिंकलर तैयार रखें।",
                "content_mr": f"मान्सूनमध्ये पावसाचा खंड पडण्याची {int(break_prob*100)}% शक्यता आहे. आच्छादन (मल्चिंग) किंवा हलकी खुरपणी करून जमिनीतील ओलावा टिकवा. ठिबक किंवा तुषार सिंचन सज्ज ठेवा.",
                "action_item_en": "Plan irrigation according to crop stage and conserve root moisture.",
                "action_item_hi": "फसल की अवस्था और मिट्टी की नमी के अनुसार सिंचाई की योजना बनाएं।",
                "action_item_mr": "पिकाच्या वाढीच्या टप्प्यानुसार आणि मातीतील ओलाव्यानुसार पाणी देण्याचे नियोजन करा."
            })

        return advisories

advisory_service = AdvisoryService()
