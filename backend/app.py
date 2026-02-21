from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# REST Countries API endpoint
COUNTRY_API = "https://restcountries.com/v3.1"

@app.route('/search', methods=['POST'])
def search_country():
    """Search for country information"""
    data = request.json
    query = data.get('query', '').lower()
    
    if not query:
        return jsonify({'error': 'Please provide a country name'}), 400
    
    try:
        # Search by country name
        response = requests.get(f"{COUNTRY_API}/name/{query}")
        
        if response.status_code == 200:
            countries = response.json()
            return jsonify({
                'success': True,
                'data': format_country_data(countries)
            })
        else:
            return jsonify({
                'success': False,
                'message': 'Country not found'
            }), 404
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/all-countries', methods=['GET'])
def get_all_countries():
    """Get list of all countries"""
    try:
        response = requests.get(f"{COUNTRY_API}/all")
        if response.status_code == 200:
            countries = response.json()
            # Return simplified list
            country_list = [
                {
                    'name': country.get('name', {}).get('common', ''),
                    'code': country.get('cca2', '')
                }
                for country in countries
            ]
            return jsonify({'success': True, 'data': country_list})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def format_country_data(countries):
    """Format country data for response"""
    formatted = []
    for country in countries:
        formatted.append({
            'name': country.get('name', {}).get('common', ''),
            'official_name': country.get('name', {}).get('official', ''),
            'capital': country.get('capital', ['N/A'])[0] if country.get('capital') else 'N/A',
            'region': country.get('region', 'N/A'),
            'subregion': country.get('subregion', 'N/A'),
            'population': country.get('population', 'N/A'),
            'area': country.get('area', 'N/A'),
            'currencies': country.get('currencies', {}),
            'languages': country.get('languages', {}),
            'flag': country.get('flag', ''),
            'code': country.get('cca2', '')
        })
    return formatted

@app.route('/', methods=['GET'])
def home():
    return jsonify({'message': 'Country Information Chatbot API'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)