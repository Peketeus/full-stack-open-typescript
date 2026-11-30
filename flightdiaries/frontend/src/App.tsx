import { useState, useEffect } from 'react';
import type { Entry, NewEntry, Weather, Visibility } from './types'
import entryService from './entryService'
import type { SyntheticEvent } from 'react';
import axios from 'axios';

interface HeaderProps {
  name: string;
};

interface ContentProps {
  entries: Entry[];
};

interface ValidationError {
  error: {
    message: string;
  }[];
}

const Header = (props: HeaderProps) => {
  return <h1>{props.name}</h1>
};

const Content = (props: ContentProps) => {
  return (
    <div>
      <h2>Diary entries</h2>
      {props.entries.map(entry => (
        <div key={entry.id}>
          <h3>{entry.date}</h3>
          <p>Visibility: {entry.visibility}</p>
          <p>Weather: {entry.weather}</p>
        </div>
      ))}
    </div>
  );
};

const weatherOptions: Weather[] = [
  'sunny', 'rainy', 'cloudy', 'stormy', 'windy'
];

const visibilityOptions: Visibility[] = [
  'great', 'good', 'ok', 'poor'
];

const App = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const appName = "Flight Diaries";
  const [date, setDate] = useState('');
  const [weather, setWeather] = useState<Weather>('sunny');
  const [visibility, setVisibility] = useState<Visibility>('great');
  const [comment, setComment] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    entryService.getAll().then(initialEntries => {
      setEntries(initialEntries)
    })
  }, [])

  const entryCreation = async (event: SyntheticEvent) => {
    event.preventDefault();

    const newEntry: NewEntry = {
      date,
      weather,
      visibility,
      comment
    };
    try {
      const createdEntry = await entryService.create(newEntry);

      setEntries(previousEntries =>
        previousEntries.concat(createdEntry)
      );

      setDate("");
      setWeather("sunny");
      setVisibility("good");
      setComment("");
      setErrorMessage("");

    } catch (error: unknown) {
      if (axios.isAxiosError<ValidationError>(error)) {
        const messages = error.response?.data.error
          ?.map(issue => issue.message)
          .join(", ");

        setErrorMessage(messages || error.message);
      } else {
        setErrorMessage("An unexpected error occurred");
      }
    }
  };

  return (
    <div>
      <Header name={appName} />
      <form onSubmit={entryCreation}>
        <h2>Add new entry</h2>
        {errorMessage && (
          <p style={{ color: 'red' }}>
            {errorMessage}
          </p>
        )}
        <div>
          date:
          <input
            type="date"
            value={date}
            onChange={event => setDate(event.target.value)}
          />
        </div>

        <div>
          weather: 
          {weatherOptions.map(option => (
            <label key={option}>
              {option}
              <input
                type="radio"
                name="weather"
                value={option}
                checked={weather === option}
                onChange={() => setWeather(option)}
              />
            </label>
          ))}
        </div>

        <div>
          visibility: 
          {visibilityOptions.map(option => (
            <label key={option}>
              {option}
              <input
                type="radio"
                name="visibility"
                value={option}
                checked={visibility === option}
                onChange={() => setVisibility(option)}
              />
            </label>
          ))}
        </div>

        <div>
          comment: 
          <input
            value={comment}
            onChange={event => setComment(event.target.value)}
          />
        </div>

        <button type="submit">add</button>
      </form>
      <Content entries={entries} />
    </div>
  )
}

export default App