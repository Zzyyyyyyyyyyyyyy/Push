ALTER TABLE IF EXISTS public.threads
  ADD COLUMN IF NOT EXISTS last_message_content TEXT,
  ADD COLUMN IF NOT EXISTS last_message_sender_id UUID,
  ADD COLUMN IF NOT EXISTS last_message_created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_message_at TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION public.sync_thread_last_message()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.threads
  SET
    last_message_content = NEW.content,
    last_message_sender_id = NEW.sender_id,
    last_message_created_at = NEW.created_at,
    last_message_at = NEW.created_at,
    updated_at = now()
  WHERE id = NEW.thread_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_message_insert_update_thread_denorm ON public.messages;

CREATE TRIGGER on_message_insert_update_thread_denorm
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_thread_last_message();
