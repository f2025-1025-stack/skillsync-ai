import { useState } from 'react';

function App() {
  const [formData, setFormData] = useState({
    education: '',
    interests: [],
    skills: '',
    goal: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  const interestsOptions = ['Programming', 'AI', 'Marketing', 'Business', 'Electrical', 'Freelancing', 'Design'];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleInterestChange = (interest) => {
    setFormData({
      ...formData,
      interests: formData.interests.includes(interest)
        ? formData.interests.filter(i => i !== interest)
        : [...formData.interests, interest]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      setResult(data.result);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    setChatLoading(true);
    try {
      const response = await fetch('http://localhost:5000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: chatMessage })
      });
      const data = await response.json();
      setChatHistory([...chatHistory, { user: chatMessage, ai: data.reply }]);
      setChatMessage('');
    } catch (error) {
      console.error('Error:', error);
    }
    setChatLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="flex flex-col items-center justify-center">
        <h1 className="text-4xl font-bold mb-8 text-center">SkillSync AI</h1>
        {!result ? (
          <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md">
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Education Level</label>
              <select
                name="education"
                value={formData.education}
                onChange={handleInputChange}
                className="w-full p-2 bg-gray-700 border border-gray-600 rounded"
                required
              >
                <option value="">Select</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Bachelor">Bachelor</option>
                <option value="Masters">Masters</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Interests</label>
              <div className="grid grid-cols-2 gap-2">
                {interestsOptions.map(interest => (
                  <label key={interest} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.interests.includes(interest)}
                      onChange={() => handleInterestChange(interest)}
                      className="mr-2"
                    />
                    {interest}
                  </label>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Skills</label>
              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleInputChange}
                placeholder="e.g., JavaScript, Python"
                className="w-full p-2 bg-gray-700 border border-gray-600 rounded"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Career Goal</label>
              <select
                name="goal"
                value={formData.goal}
                onChange={handleInputChange}
                className="w-full p-2 bg-gray-700 border border-gray-600 rounded"
                required
              >
                <option value="">Select</option>
                <option value="Job">Job</option>
                <option value="Freelancing">Freelancing</option>
                <option value="Business">Business</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </form>
        ) : (
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-2xl mb-8">
            <h2 className="text-2xl font-bold mb-4">Your Career Analysis</h2>
            <pre className="whitespace-pre-wrap text-gray-300">{result}</pre>
            <button
              onClick={() => setResult(null)}
              className="mt-4 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
            >
              Back to Form
            </button>
          </div>
        )}
      </div>
      {/* Chatbot Section */}
      <div className="mt-8 w-full max-w-2xl mx-auto bg-gray-800 p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Career Chatbot</h2>
        <div className="mb-4 h-64 overflow-y-auto bg-gray-700 p-4 rounded">
          {chatHistory.map((chat, index) => (
            <div key={index} className="mb-2">
              <p className="text-blue-400"><strong>You:</strong> {chat.user}</p>
              <p className="text-green-400"><strong>AI:</strong> {chat.ai}</p>
            </div>
          ))}
        </div>
        <form onSubmit={handleChatSubmit} className="flex">
          <input
            type="text"
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            placeholder="Ask a career question..."
            className="flex-1 p-2 bg-gray-700 border border-gray-600 rounded-l"
            disabled={chatLoading}
          />
          <button
            type="submit"
            disabled={chatLoading}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-r disabled:opacity-50"
          >
            {chatLoading ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;