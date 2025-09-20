import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Button, Table } from 'react-bootstrap';
import { FaPauseCircle, FaPlayCircle } from 'react-icons/fa';

function Playlist() {
  const [playlist, setPlaylist] = useState([]);
  const [currentlyPlayingAudio, setCurrentlyPlayingAudio] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const currentIndexRef = useRef(0);

  useEffect(() => {
    fetchPlaylist();
  }, []);

  const fetchPlaylist = async () => {
    try {
      const response = await axios.get('http://localhost:3000/playlist');
      setPlaylist(response.data);
    } catch (error) {
      console.error('Error fetching playlist items: ', error);
    }
  };

  // To pause any currently playing audio and set the new one
  const handleAudioPlay = (audioElement, index) => {
    if (currentlyPlayingAudio && currentlyPlayingAudio !== audioElement) {
      currentlyPlayingAudio.pause();
    }
    setCurrentlyPlayingAudio(audioElement);
    currentIndexRef.current = index;
    setIsPlaying(true);
  };

  // Attach event listeners to each audio element after rendering playlist
  useEffect(() => {
    playlist.forEach((item, index) => {
      const audioEl = document.getElementById(`audio-${item.id}`);
      if (audioEl) {
        // Remove previous listeners to avoid duplicates
        audioEl.onplay = null;
        audioEl.onended = null;

        audioEl.onplay = () => handleAudioPlay(audioEl, index);

        audioEl.onended = () => {
          // Play next song when current ends
          const nextIndex = (index + 1) % playlist.length;
          const nextAudioEl = document.getElementById(`audio-${playlist[nextIndex].id}`);
          if (nextAudioEl) {
            nextAudioEl.play();
          } else {
            setIsPlaying(false);
            setCurrentlyPlayingAudio(null);
          }
        };
      }
    });

    // Cleanup function to remove event listeners
    return () => {
      playlist.forEach((item) => {
        const audioEl = document.getElementById(`audio-${item.id}`);
        if (audioEl) {
          audioEl.onplay = null;
          audioEl.onended = null;
        }
      });
    };
  }, [playlist]);

  const removeFromPlaylist = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/playlist/${id}`);
      fetchPlaylist();

      // If removed song was playing, reset state
      if (currentlyPlayingAudio && currentlyPlayingAudio.id === `audio-${id}`) {
        setIsPlaying(false);
        setCurrentlyPlayingAudio(null);
      }
    } catch (error) {
      console.error('Error removing item from playlist: ', error);
    }
  };

  const playAllSongs = () => {
    if (playlist.length === 0) return;

    if (!currentlyPlayingAudio) {
      // Start playing from first song
      const firstAudio = document.getElementById(`audio-${playlist[0].id}`);
      if (firstAudio) {
        firstAudio.play();
      }
    } else if (currentlyPlayingAudio.paused) {
      currentlyPlayingAudio.play();
      setIsPlaying(true);
    } else {
      currentlyPlayingAudio.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div>
      <div style={{ marginLeft: '230px' }}>
        <div className="container mx-auto p-8">
          <h2 className="text-3xl font-semibold mb-4 text-center">Playlist</h2>

          <Table responsive style={{ width: '1150px' }}>
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Genre</th>
                <th>Actions</th>
                <th>
                  <Button
                    style={{
                      backgroundColor: 'blue',
                      border: 'none',
                      width: '50px',
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                    onClick={playAllSongs}
                    aria-label={isPlaying ? 'Pause all songs' : 'Play all songs'}
                  >
                    {isPlaying ? (
                      <FaPauseCircle
                        style={{ width: '40px', height: '25px', display: 'flex', justifyContent: 'center' }}
                      />
                    ) : (
                      <FaPlayCircle
                        style={{ width: '40px', height: '25px', display: 'flex', justifyContent: 'center' }}
                      />
                    )}
                  </Button>
                </th>
              </tr>
            </thead>
            <tbody>
              {playlist.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <img
                        src={item.imgUrl}
                        alt={item.title || 'Item'}
                        className="rounded"
                        style={{ height: '50px', width: '50px', objectFit: 'cover' }}
                      />
                      <div style={{ paddingLeft: '20px' }}>
                        <strong>{item.title}</strong>
                        <p>{item.singer}</p>
                      </div>
                    </div>
                  </td>
                  <td>{item.genre}</td>
                  <td>
                    <audio controls id={`audio-${item.id}`} style={{ width: '280px' }}>
                      <source src={item.songUrl} />
                      Your browser does not support the audio element.
                    </audio>
                  </td>
                  <td>
                    <Button
                      style={{ backgroundColor: 'red', border: 'none' }}
                      onClick={() => removeFromPlaylist(item.id)}
                      aria-label={`Remove ${item.title} from playlist`}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
}

export default Playlist;
