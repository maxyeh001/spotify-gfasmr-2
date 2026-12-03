import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';

// Quote-aware CSV parser: handles quoted fields containing commas,
// quotes (""), and newlines, plus a header row. The old naive split(',')
// broke on titles like "Hello, baby" — see data/gfasmr-full-catalog.csv.
function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v.trim().length > 0)) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((v) => v.trim().length > 0)) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const r: any = {};
    headers.forEach((h, idx) => { r[h] = (cols[idx] ?? '').trim(); });
    return r;
  });
}

export async function POST(req: Request) {
  const logs: string[] = [];
  const log = (msg: string) => {
    console.log(msg);
    logs.push(msg);
  };

  try {
    const supabase = createRouteHandlerClient({ cookies });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      log('❌ Unauthorized request');
      return NextResponse.json({ error: 'Unauthorized', logs }, { status: 401 });
    }

    // Optional: enforce admin-only via profiles.role
    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (profileErr) {
      log(`❌ Error loading profile: ${profileErr.message}`);
      return NextResponse.json(
        { error: 'Profile lookup failed', logs },
        { status: 500 }
      );
    }

    if (!profile || profile.role !== 'admin') {
      log('❌ Forbidden: user is not admin');
      return NextResponse.json({ error: 'Forbidden', logs }, { status: 403 });
    }

    const form = await req.formData();

    const csvFile = form.get('csv') as File | null;
    if (!csvFile) {
      log('❌ Missing CSV file in formData');
      return NextResponse.json({ error: 'Missing CSV', logs }, { status: 400 });
    }

    // Parse CSV
    const csvText = await csvFile.text();
    const rows = parseCsv(csvText);
    log(`Found ${rows.length} data rows in CSV`);

    // Uploaded files
    const audioFiles = form.getAll('songs') as File[];
    const imageFiles = form.getAll('images') as File[];

    log(`Received ${audioFiles.length} audio file(s), ${imageFiles.length} image file(s)`);

    const findFile = (name: string, files: File[]) =>
      files.find((f) => f.name === name);

    for (const row of rows) {
      const {
        audio_file,
        image_file,
        title,
        artist_name,
        artist_bio,
        playlist_name,
        playlist_position,
        audio_path,
        image_path,
        // Remote-URL import (data/gfasmr-full-catalog.csv): song_path is a
        // full http(s) media URL and no audio file is uploaded. The player
        // (hooks/useLoadSongUrl) already plays http song_path values as-is.
        // plays / page_url / tags have no column in the songs table and are
        // kept in the seed file for reference only.
        song_path,
      } = row;

      const remoteUrl =
        typeof song_path === 'string' && /^https?:\/\//.test(song_path.trim())
          ? song_path.trim()
          : '';

      // REQUIRED FIELDS: remote rows need only title + artist + song_path;
      // file rows need an uploaded audio file as before.
      if (!title || !artist_name || (!remoteUrl && !audio_file)) {
        log(`Skipping row (missing required fields): ${JSON.stringify(row)}`);
        continue;
      }

      log(`Processing "${title}" by "${artist_name}"`);

      // -------- Remote URL: skip if this URL is already imported --------
      if (remoteUrl) {
        const { data: existing } = await supabase
          .from('songs')
          .select('id')
          .eq('song_path', remoteUrl)
          .maybeSingle();
        if (existing) {
          log(`  ⏭️ Already imported, skipping: ${remoteUrl}`);
          continue;
        }
      }

      // -------- Artist: find or create --------
      let { data: artist, error: artistErr } = await supabase
        .from('artists')
        .select('*')
        .eq('name', artist_name)
        .maybeSingle();

      if (artistErr) {
        log(`  ⚠️ Error querying artist "${artist_name}": ${artistErr.message}`);
      }

      if (!artist) {
        const { data: createdArtist, error: createArtistErr } = await supabase
          .from('artists')
          .insert({
            name: artist_name,
            bio: artist_bio || null,
            avatar_path: null,
            hero_path: null,
          })
          .select('*')
          .single();

        if (createArtistErr || !createdArtist) {
          log(`  ❌ Failed to create artist "${artist_name}": ${createArtistErr?.message}`);
          continue;
        }

        artist = createdArtist;
        log(`  ✅ Created artist: ${artist_name}`);
      }

      // -------- Audio: remote URL, or upload to songs bucket --------
      // Remote rows store the URL directly as song_path (no download).
      const audioStoragePath = remoteUrl
        ? remoteUrl
        : await (async () => {
            const audioFile = findFile(audio_file, audioFiles);
            if (!audioFile) {
              log(`  ⚠️ Audio file not found in upload: ${audio_file}`);
              return null;
            }
            const path =
              (audio_path && String(audio_path).trim()) ||
              `imports/${Date.now()}-${audioFile.name}`;
            const { error: audioUploadErr } = await supabase.storage
              .from('songs')
              .upload(path, audioFile, {
                cacheControl: '3600',
                upsert: false,
              });
            if (audioUploadErr) {
              log(
                `  ❌ Failed to upload audio "${audio_file}" to "${path}": ${audioUploadErr.message}`
              );
              return null;
            }
            return path;
          })();
      if (!audioStoragePath) continue;

      // -------- Image upload (optional) --------
      let finalImagePath: string | null = null;

      if (image_file) {
        const imageFile = findFile(image_file, imageFiles);
        if (!imageFile) {
          log(`  ⚠️ Image file listed but not uploaded: ${image_file}`);
        } else {
          const imageStoragePath =
            (image_path && String(image_path).trim()) ||
            `imports/${Date.now()}-${imageFile.name}`;

          const { error: imageUploadErr } = await supabase.storage
            .from('images')
            .upload(imageStoragePath, imageFile, {
              cacheControl: '3600',
              upsert: false,
            });

          if (imageUploadErr) {
            log(
              `  ⚠️ Failed to upload image "${image_file}" to "${imageStoragePath}": ${imageUploadErr.message}`
            );
          } else {
            finalImagePath = imageStoragePath;
            log(`  ✅ Uploaded image: ${image_file} -> ${imageStoragePath}`);
          }
        }
      }

      // -------- Create song --------
      const { data: song, error: songErr } = await supabase
        .from('songs')
        .insert({
          title,
          author: artist_name,
          artist_id: artist.id,
          song_path: audioStoragePath,
          image_path: finalImagePath,
          user_id: user.id,
        })
        .select('*')
        .single();

      if (songErr || !song) {
        log(`  ❌ Failed to insert song "${title}": ${songErr?.message}`);
        continue;
      }

      log(`  ✅ Created song: ${song.title}`);

      // -------- Playlist (optional) --------
      if (playlist_name) {
        let { data: playlist, error: playlistErr } = await supabase
          .from('playlists')
          .select('*')
          .eq('name', playlist_name)
          .maybeSingle();

        if (playlistErr) {
          log(
            `  ⚠️ Error checking playlist "${playlist_name}": ${playlistErr.message}`
          );
        }

        if (!playlist) {
          const { data: createdPlaylist, error: createPlaylistErr } =
            await supabase
              .from('playlists')
              .insert({
                name: playlist_name,
                description: null,
                image_path: null,
              })
              .select('*')
              .single();

          if (createPlaylistErr || !createdPlaylist) {
            log(
              `  ❌ Failed to create playlist "${playlist_name}": ${createPlaylistErr?.message}`
            );
            continue;
          }

          playlist = createdPlaylist;
          log(`  ✅ Created playlist: ${playlist_name}`);
        }

        const pos = playlist_position ? Number(playlist_position) : null;

        const { error: linkErr } = await supabase.from('playlist_songs').insert({
          playlist_id: playlist.id,
          song_id: song.id,
          position: Number.isFinite(pos) ? pos : null,
        });

        if (linkErr) {
          log(
            `  ⚠️ Failed to link song to playlist "${playlist_name}": ${linkErr.message}`
          );
        } else {
          log(`  ✅ Added to playlist "${playlist_name}"`);
        }
      }
    }

    log('✅ IMPORT COMPLETE');
    return NextResponse.json({ logs });
  } catch (err: any) {
    log(`❌ Unexpected server error: ${err?.message || String(err)}`);
    return NextResponse.json(
      { error: 'Internal server error', logs },
      { status: 500 }
    );
  }
}
